import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Upload, X, AlertCircle } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { foodApi } from '../../api/food'
import type { FoodCategory } from '../../types'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  category_id: z.string().min(1, 'Please select a category'),
  quantity: z.number({ coerce: true }).int().positive('Quantity must be positive'),
  quantity_unit: z.string().min(1, 'Unit is required'),
  is_vegetarian: z.boolean(),
  prepared_at: z.string().min(1, 'Preparation date/time is required'),
  collection_deadline: z.string().min(1, 'Collection deadline is required'),
  pickup_address: z.string().min(5, 'Pickup address is required'),
  pickup_lat: z.number({ coerce: true }).optional(),
  pickup_lng: z.number({ coerce: true }).optional(),
  storage_info: z.string().optional(),
  allergens: z.string().optional(),
  handling_instructions: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CreateDonation() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<FoodCategory[]>([])
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_vegetarian: true, quantity_unit: 'servings' },
  })

  useEffect(() => {
    foodApi.getCategories().then(r => setCategories(r.data))
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        category_id: Number(data.category_id),
        prepared_at: new Date(data.prepared_at).toISOString(),
        collection_deadline: new Date(data.collection_deadline).toISOString(),
      }
      const { data: donation } = await foodApi.createDonation(payload)

      if (imageFile) {
        await foodApi.uploadImage(donation.id, imageFile)
      }

      toast.success('Donation listed successfully! 🎉')
      navigate('/dashboard/donor/donations')
    } catch {
      // handled
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text">Create Food Donation</h1>
          <p className="text-gray-500 mt-1">Share your surplus food with the community</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" data-testid="create-donation-form">

            {/* Food Safety Notice */}
            <div className="flex gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-700">
                <strong>Food Safety:</strong> Only share food that is safe to consume. Ensure accurate preparation date and collection deadline. Never list food past its safe collection time.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Food Name / Title *</label>
              <input {...register('title')} placeholder="e.g. Rice and Dal – 20 portions" className="input-field" data-testid="donation-title" />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Description</label>
              <textarea {...register('description')} rows={3} placeholder="Describe the food, preparation method, etc." className="input-field resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Category *</label>
                <select {...register('category_id')} className="input-field" data-testid="category-select">
                  <option value="">Select category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
                {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Type *</label>
                <select {...register('is_vegetarian', { setValueAs: v => v === 'true' })} className="input-field">
                  <option value="true">🌿 Vegetarian</option>
                  <option value="false">🍗 Non-Vegetarian</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Quantity *</label>
                <input {...register('quantity')} type="number" min="1" placeholder="20" className="input-field" data-testid="quantity-input" />
                {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Unit *</label>
                <select {...register('quantity_unit')} className="input-field">
                  <option value="servings">Servings</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="pieces">Pieces</option>
                  <option value="packets">Packets</option>
                  <option value="boxes">Boxes</option>
                  <option value="litres">Litres</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Prepared At *</label>
                <input {...register('prepared_at')} type="datetime-local" className="input-field" />
                {errors.prepared_at && <p className="text-red-500 text-xs mt-1">{errors.prepared_at.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Collection Deadline *</label>
                <input {...register('collection_deadline')} type="datetime-local" className="input-field" />
                {errors.collection_deadline && <p className="text-red-500 text-xs mt-1">{errors.collection_deadline.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Pickup Address *</label>
              <textarea {...register('pickup_address')} rows={2} placeholder="123 Main Street, Delhi 110001" className="input-field resize-none" />
              {errors.pickup_address && <p className="text-red-500 text-xs mt-1">{errors.pickup_address.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Latitude (optional)</label>
                <input {...register('pickup_lat')} type="number" step="any" placeholder="28.6139" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Longitude (optional)</label>
                <input {...register('pickup_lng')} type="number" step="any" placeholder="77.2090" className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Storage Information</label>
              <input {...register('storage_info')} placeholder="e.g. Keep refrigerated, serve within 4 hours" className="input-field" />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Allergens</label>
              <input {...register('allergens')} placeholder="e.g. Contains nuts, dairy, gluten" className="input-field" />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Handling Instructions</label>
              <textarea {...register('handling_instructions')} rows={2} placeholder="e.g. Reheat before serving" className="input-field resize-none" />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Food Photo</label>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4">
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null) }}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center gap-2 cursor-pointer py-4" data-testid="image-upload">
                    <Upload className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-500">Click to upload food photo (max 5MB)</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
                data-testid="submit-donation"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'List Donation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
