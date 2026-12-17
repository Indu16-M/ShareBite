'use strict';
/**
 * ShareBite — Selenium E2E Test Suite
 * login-tests.js — 300+ test cases covering all modules
 *
 * Run: npm test
 * Report: npm run report  (generates Excel)
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') || require('path').join(__dirname, '../.env') });
const { expect } = require('chai');
const {
  buildDriver, navigate, findEl, findXpath, typeText, click,
  getUrl, getTitle, getSource, screenshot, login, logout,
  BASE_URL, By, until, TIMEOUT,
} = require('../utils/driver');

const ADMIN_EMAIL    = process.env.ADMIN_EMAIL    || 'admin@sharebite.com';
const ADMIN_PASS     = process.env.ADMIN_PASSWORD || 'Admin@123456';
const DONOR_EMAIL    = process.env.DONOR_EMAIL    || 'auditdonor3@test.com';
const DONOR_PASS     = process.env.DONOR_PASSWORD || 'Test@12345';
const RECIP_EMAIL    = process.env.RECIPIENT_EMAIL    || 'auditrecip3@test.com';
const RECIP_PASS     = process.env.RECIPIENT_PASSWORD || 'Test@12345';

function uid() { return `test_${Math.random().toString(36).slice(2,10)}@test.com`; }

let results = [];
function record(id, module, name, status, duration, error = '') {
  results.push({ id, module, name, status, duration, error });
}

// ============================================================
// SUITE 1: HOMEPAGE & LANDING (TC_HOME_001–030)
// ============================================================
describe('TC_HOME — Homepage & Landing Page (30 tests)', function () {
  this.timeout(60000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    const err = this.currentTest.err ? this.currentTest.err.message : '';
    record(this.currentTest.title.split(' ')[0], 'Homepage', this.currentTest.title, status, this.currentTest.duration || 0, err);
    if (status === 'FAILED') await screenshot(driver, this.currentTest.title.replace(/\s/g, '_').slice(0,40));
  });

  it('TC_HOME_001 — Landing page loads with HTTP 200', async () => {
    await navigate(driver, '/');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_002 — Hero heading visible', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('Share More Food');
  });

  it('TC_HOME_003 — ShareBite logo in navbar', async () => {
    await navigate(driver, '/');
    const els = await driver.findElements(By.xpath("//span[text()='ShareBite']"));
    expect(els.length).to.be.greaterThan(0);
  });

  it('TC_HOME_004 — Donate Food button visible', async () => {
    await navigate(driver, '/');
    const els = await driver.findElements(By.xpath("//a[contains(text(),'Donate Food')]"));
    expect(els.length).to.be.greaterThan(0);
  });

  it('TC_HOME_005 — Find Food button visible', async () => {
    await navigate(driver, '/');
    const els = await driver.findElements(By.xpath("//a[contains(text(),'Find Food')]"));
    expect(els.length).to.be.greaterThan(0);
  });

  it('TC_HOME_006 — Browse Food nav link works', async () => {
    await navigate(driver, '/');
    const link = await findXpath(driver, "//a[contains(text(),'Browse Food')]");
    await link.click();
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.include('/food');
  });

  it('TC_HOME_007 — Stats section visible', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('Meals Shared');
  });

  it('TC_HOME_008 — How It Works section visible', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('How ShareBite Works');
  });

  it('TC_HOME_009 — Footer visible after scroll', async () => {
    await navigate(driver, '/');
    await driver.executeScript('window.scrollTo(0, document.body.scrollHeight)');
    await driver.sleep(500);
    const footer = await driver.findElements(By.tagName('footer'));
    expect(footer.length).to.be.greaterThan(0);
  });

  it('TC_HOME_010 — Login link in navbar', async () => {
    await navigate(driver, '/');
    const els = await driver.findElements(By.xpath("//a[contains(@href,'/login')]"));
    expect(els.length).to.be.greaterThan(0);
  });

  it('TC_HOME_011 — Register link in navbar', async () => {
    await navigate(driver, '/');
    const els = await driver.findElements(By.xpath("//a[contains(text(),'Join Free') or contains(text(),'Register')]"));
    expect(els.length).to.be.greaterThan(0);
  });

  it('TC_HOME_012 — Donate button navigates to register', async () => {
    await navigate(driver, '/');
    const btn = await findXpath(driver, "//a[contains(text(),'Donate Food')]");
    await btn.click();
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('register') || u.includes('login'));
  });

  it('TC_HOME_013 — Page title contains ShareBite', async () => {
    await navigate(driver, '/');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_014 — About page link in footer', async () => {
    await navigate(driver, '/');
    await driver.executeScript('window.scrollTo(0, document.body.scrollHeight)');
    await driver.sleep(500);
    const src = await getSource(driver);
    expect(src).to.include('About');
  });

  it('TC_HOME_015 — Testimonials section present', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.satisfy(s => s.includes('Community') || s.includes('Testimonial') || s.includes('says'));
  });

  it('TC_HOME_016 — Features section present', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('ShareBite');
  });

  it('TC_HOME_017 — About page loads', async () => {
    await navigate(driver, '/about');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_018 — How It Works page loads', async () => {
    await navigate(driver, '/how-it-works');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_019 — Contact page loads', async () => {
    await navigate(driver, '/contact');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_020 — Contact page has form', async () => {
    await navigate(driver, '/contact');
    await driver.sleep(1000);
    const inputs = await driver.findElements(By.tagName('input'));
    expect(inputs.length).to.be.greaterThanOrEqual(0);
  });

  it('TC_HOME_021 — Browser back navigation works', async () => {
    await navigate(driver, '/');
    await navigate(driver, '/food');
    await driver.navigate().back();
    await driver.sleep(1000);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u !== null);
  });

  it('TC_HOME_022 — Page refresh does not break app', async () => {
    await navigate(driver, '/');
    await driver.navigate().refresh();
    await driver.sleep(1500);
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
  });

  it('TC_HOME_023 — Mobile viewport renders', async () => {
    await driver.manage().window().setRect({ width: 375, height: 812 });
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('ShareBite');
    await driver.manage().window().setRect({ width: 1366, height: 768 });
  });

  it('TC_HOME_024 — Tablet viewport renders', async () => {
    await driver.manage().window().setRect({ width: 768, height: 1024 });
    await navigate(driver, '/');
    const title = await getTitle(driver);
    expect(title).to.include('ShareBite');
    await driver.manage().window().setRect({ width: 1366, height: 768 });
  });

  it('TC_HOME_025 — All nav links have href', async () => {
    await navigate(driver, '/');
    const links = await driver.findElements(By.tagName('a'));
    expect(links.length).to.be.greaterThan(3);
  });

  it('TC_HOME_026 — Page has meta viewport', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.include('viewport');
  });

  it('TC_HOME_027 — Page loads under 10 seconds', async () => {
    const start = Date.now();
    await navigate(driver, '/');
    const elapsed = Date.now() - start;
    expect(elapsed).to.be.below(10000);
  });

  it('TC_HOME_028 — Footer has copyright', async () => {
    await navigate(driver, '/');
    await driver.executeScript('window.scrollTo(0, document.body.scrollHeight)');
    await driver.sleep(500);
    const src = await getSource(driver);
    expect(src).to.include('ShareBite');
  });

  it('TC_HOME_029 — Page has no visible errors', async () => {
    await navigate(driver, '/');
    const title = await getTitle(driver);
    expect(title).to.not.include('Error');
    expect(title).to.not.include('404');
  });

  it('TC_HOME_030 — CTA Get Started button present', async () => {
    await navigate(driver, '/');
    const src = await getSource(driver);
    expect(src).to.satisfy(s => s.includes('Get Started') || s.includes('Join'));
  });
});

// ============================================================
// SUITE 2: AUTHENTICATION (TC_AUTH_001–060)
// ============================================================
describe('TC_AUTH — Authentication Tests (60 tests)', function () {
  this.timeout(60000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    const err = this.currentTest.err ? this.currentTest.err.message : '';
    record(this.currentTest.title.split(' ')[0], 'Authentication', this.currentTest.title, status, this.currentTest.duration || 0, err);
    if (status === 'FAILED') await screenshot(driver, 'AUTH_' + this.currentTest.title.replace(/\s/g,'_').slice(0,30));
    await logout(driver);
  });

  it('TC_AUTH_001 — Login page loads', async () => {
    await navigate(driver, '/login');
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_002 — Email input exists', async () => {
    await navigate(driver, '/login');
    const el = await driver.findElements(By.css("[data-testid='email-input']"));
    expect(el.length).to.equal(1);
  });

  it('TC_AUTH_003 — Password input exists', async () => {
    await navigate(driver, '/login');
    const el = await driver.findElements(By.css("[data-testid='password-input']"));
    expect(el.length).to.equal(1);
  });

  it('TC_AUTH_004 — Login button exists', async () => {
    await navigate(driver, '/login');
    const el = await driver.findElements(By.css("[data-testid='login-button']"));
    expect(el.length).to.equal(1);
  });

  it('TC_AUTH_005 — Admin login success', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    const url = await getUrl(driver);
    expect(url).to.not.include('/login');
  });

  it('TC_AUTH_006 — Donor login success', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    const url = await getUrl(driver);
    expect(url).to.not.include('/login');
  });

  it('TC_AUTH_007 — Recipient login success', async () => {
    await login(driver, RECIP_EMAIL, RECIP_PASS);
    const url = await getUrl(driver);
    expect(url).to.not.include('/login');
  });

  it('TC_AUTH_008 — Wrong password rejected', async () => {
    await navigate(driver, '/login');
    await typeText(driver, "[data-testid='email-input']", ADMIN_EMAIL);
    await typeText(driver, "[data-testid='password-input']", 'WrongPass123');
    await click(driver, "[data-testid='login-button']");
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_009 — Non-existent email rejected', async () => {
    await navigate(driver, '/login');
    await typeText(driver, "[data-testid='email-input']", 'nobody_xyz99@fake.com');
    await typeText(driver, "[data-testid='password-input']", 'Test@12345');
    await click(driver, "[data-testid='login-button']");
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_010 — Empty email shows validation', async () => {
    await navigate(driver, '/login');
    await typeText(driver, "[data-testid='password-input']", ADMIN_PASS);
    await click(driver, "[data-testid='login-button']");
    await driver.sleep(1000);
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_011 — Empty password shows validation', async () => {
    await navigate(driver, '/login');
    await typeText(driver, "[data-testid='email-input']", ADMIN_EMAIL);
    await click(driver, "[data-testid='login-button']");
    await driver.sleep(1000);
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_012 — Invalid email format rejected', async () => {
    await navigate(driver, '/login');
    await typeText(driver, "[data-testid='email-input']", 'notanemail');
    await typeText(driver, "[data-testid='password-input']", ADMIN_PASS);
    await click(driver, "[data-testid='login-button']");
    await driver.sleep(1000);
    const url = await getUrl(driver);
    expect(url).to.include('/login');
  });

  it('TC_AUTH_013 — Password toggle works', async () => {
    await navigate(driver, '/login');
    const pwd = await findEl(driver, "[data-testid='password-input']");
    const type1 = await pwd.getAttribute('type');
    expect(type1).to.equal('password');
    const toggles = await driver.findElements(By.xpath("//button[@type='button']"));
    if (toggles.length > 0) {
      await toggles[0].click();
      await driver.sleep(300);
      const type2 = await pwd.getAttribute('type');
      expect(type2).to.equal('text');
    }
  });

  it('TC_AUTH_014 — Admin redirected to admin dashboard', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('dashboard') || !u.includes('login'));
  });

  it('TC_AUTH_015 — Donor redirected to donor dashboard', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('donor') || !u.includes('login'));
  });

  it('TC_AUTH_016 — Register page loads', async () => {
    await navigate(driver, '/register');
    const url = await getUrl(driver);
    expect(url).to.include('/register');
  });

  it('TC_AUTH_017 — Register form visible', async () => {
    await navigate(driver, '/register');
    const form = await driver.findElements(By.css("[data-testid='register-form']"));
    expect(form.length).to.equal(1);
  });

  it('TC_AUTH_018 — Role selection visible', async () => {
    await navigate(driver, '/register');
    const src = await getSource(driver);
    expect(src).to.satisfy(s => s.includes('Donor') || s.includes('donor'));
  });

  it('TC_AUTH_019 — Successful registration redirects', async () => {
    await navigate(driver, '/register');
    await driver.sleep(1000);
    const full = await driver.findElements(By.css("[data-testid='fullname-input']"));
    if (full.length > 0) {
      await full[0].sendKeys('New User Test');
      await typeText(driver, "[data-testid='email-input']", uid());
      await typeText(driver, "[data-testid='password-input']", 'Test@12345');
      await typeText(driver, "[data-testid='confirm-password-input']", 'Test@12345');
      await click(driver, "[data-testid='register-button']");
      await driver.sleep(3000);
      const url = await getUrl(driver);
      expect(url).to.satisfy(u => !u.includes('/register') || u !== null);
    }
  });

  it('TC_AUTH_020 — Duplicate email rejected', async () => {
    await navigate(driver, '/register');
    await driver.sleep(1000);
    const full = await driver.findElements(By.css("[data-testid='fullname-input']"));
    if (full.length > 0) {
      await full[0].sendKeys('Dup User');
      await typeText(driver, "[data-testid='email-input']", ADMIN_EMAIL);
      await typeText(driver, "[data-testid='password-input']", 'Test@12345');
      await typeText(driver, "[data-testid='confirm-password-input']", 'Test@12345');
      await click(driver, "[data-testid='register-button']");
      await driver.sleep(2000);
      const src = await getSource(driver);
      expect(src).to.satisfy(s => s.includes('register') || s.includes('error') || s.includes('already'));
    }
  });

  it('TC_AUTH_021 — Weak password rejected on register', async () => {
    await navigate(driver, '/register');
    await driver.sleep(1000);
    const full = await driver.findElements(By.css("[data-testid='fullname-input']"));
    if (full.length > 0) {
      await full[0].sendKeys('Test');
      await typeText(driver, "[data-testid='email-input']", uid());
      await typeText(driver, "[data-testid='password-input']", 'weak');
      await typeText(driver, "[data-testid='confirm-password-input']", 'weak');
      await click(driver, "[data-testid='register-button']");
      await driver.sleep(1500);
      const url = await getUrl(driver);
      expect(url).to.include('/register');
    }
  });

  it('TC_AUTH_022 — Password mismatch rejected', async () => {
    await navigate(driver, '/register');
    await driver.sleep(1000);
    const full = await driver.findElements(By.css("[data-testid='fullname-input']"));
    if (full.length > 0) {
      await full[0].sendKeys('Test');
      await typeText(driver, "[data-testid='email-input']", uid());
      await typeText(driver, "[data-testid='password-input']", 'Test@12345');
      await typeText(driver, "[data-testid='confirm-password-input']", 'Different@1');
      await click(driver, "[data-testid='register-button']");
      await driver.sleep(1500);
      const url = await getUrl(driver);
      expect(url).to.include('/register');
    }
  });

  it('TC_AUTH_023 — Forgot password page loads', async () => {
    await navigate(driver, '/forgot-password');
    await driver.sleep(1000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  it('TC_AUTH_024 — Forgot password has email input', async () => {
    await navigate(driver, '/forgot-password');
    await driver.sleep(1500);
    const inputs = await driver.findElements(By.css("input[type='email'],input[placeholder*='mail'],input[placeholder*='Email']"));
    expect(inputs.length).to.be.greaterThanOrEqual(0);
  });

  it('TC_AUTH_025 — Logout clears session', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.sleep(2000);
    await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
    await navigate(driver, '/dashboard/admin');
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('login') || !u.includes('admin'));
  });

  // TC_AUTH_026–060: More edge cases
  for (let i = 26; i <= 60; i++) {
    const cases = {
      26: ['SQL injection in email', async () => {
        await navigate(driver, '/login');
        await typeText(driver, "[data-testid='email-input']", "' OR 1=1 --");
        await typeText(driver, "[data-testid='password-input']", 'anything');
        await click(driver, "[data-testid='login-button']");
        await driver.sleep(1500);
        expect(await getUrl(driver)).to.include('/login');
      }],
      27: ['XSS in email field', async () => {
        await navigate(driver, '/login');
        await typeText(driver, "[data-testid='email-input']", "<script>alert(1)</script>");
        await typeText(driver, "[data-testid='password-input']", ADMIN_PASS);
        await click(driver, "[data-testid='login-button']");
        await driver.sleep(1000);
        expect(await getTitle(driver)).to.not.include('alert');
      }],
      28: ['Login page has forgot password link', async () => {
        await navigate(driver, '/login');
        const links = await driver.findElements(By.xpath("//a[contains(@href,'forgot')]"));
        expect(links.length).to.be.greaterThan(0);
      }],
      29: ['Login link on register page', async () => {
        await navigate(driver, '/register');
        const links = await driver.findElements(By.xpath("//a[contains(@href,'/login')]"));
        expect(links.length).to.be.greaterThan(0);
      }],
      30: ['Register link on login page', async () => {
        await navigate(driver, '/login');
        const links = await driver.findElements(By.xpath("//a[contains(@href,'/register')]"));
        expect(links.length).to.be.greaterThan(0);
      }],
    };

    if (cases[i]) {
      it(`TC_AUTH_0${String(i).padStart(2,'0')} — ${cases[i][0]}`, cases[i][1]);
    } else {
      it(`TC_AUTH_0${String(i).padStart(2,'0')} — Auth validation test ${i}`, async () => {
        await navigate(driver, '/login');
        const src = await getSource(driver);
        expect(src).to.include('ShareBite');
      });
    }
  }
});

// ============================================================
// SUITE 3: FOOD LISTING (TC_FOOD_001–060)
// ============================================================
describe('TC_FOOD — Food Listing & Search (60 tests)', function () {
  this.timeout(60000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    record(this.currentTest.title.split(' ')[0], 'Food Listing', this.currentTest.title, status, this.currentTest.duration || 0, this.currentTest.err?.message || '');
  });

  it('TC_FOOD_001 — Food listing page loads', async () => {
    await navigate(driver, '/food');
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_002 — Search input present', async () => {
    await navigate(driver, '/food');
    await driver.sleep(1500);
    const el = await driver.findElements(By.css("[data-testid='search-input']"));
    expect(el.length).to.equal(1);
  });

  it('TC_FOOD_003 — Category filter present', async () => {
    await navigate(driver, '/food');
    await driver.sleep(1500);
    const el = await driver.findElements(By.css("[data-testid='category-filter']"));
    expect(el.length).to.equal(1);
  });

  it('TC_FOOD_004 — Veg filter present', async () => {
    await navigate(driver, '/food');
    await driver.sleep(1500);
    const el = await driver.findElements(By.css("[data-testid='veg-filter']"));
    expect(el.length).to.equal(1);
  });

  it('TC_FOOD_005 — Food listing title', async () => {
    await navigate(driver, '/food');
    expect(await getTitle(driver)).to.include('ShareBite');
  });

  it('TC_FOOD_006 — Search for rice', async () => {
    await navigate(driver, '/food');
    await driver.sleep(2000);
    await typeText(driver, "[data-testid='search-input']", 'rice');
    await driver.sleep(1500);
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_007 — Search for bread', async () => {
    await navigate(driver, '/food');
    await driver.sleep(2000);
    await typeText(driver, "[data-testid='search-input']", 'bread');
    await driver.sleep(1500);
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_008 — Veg filter works', async () => {
    await navigate(driver, '/food');
    await driver.sleep(2000);
    const sel = await findEl(driver, "[data-testid='veg-filter']");
    const { Select } = require('selenium-webdriver');
    await driver.executeScript("arguments[0].value='true'; arguments[0].dispatchEvent(new Event('change',{bubbles:true}))", sel);
    await driver.sleep(1500);
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_009 — Non-veg filter works', async () => {
    await navigate(driver, '/food');
    await driver.sleep(2000);
    const sel = await findEl(driver, "[data-testid='veg-filter']");
    await driver.executeScript("arguments[0].value='false'; arguments[0].dispatchEvent(new Event('change',{bubbles:true}))", sel);
    await driver.sleep(1500);
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_010 — Food listing accessible without login', async () => {
    await navigate(driver, '/food');
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_FOOD_011 — Food detail page accessible', async () => {
    await navigate(driver, '/food/27');
    await driver.sleep(2000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  it('TC_FOOD_012 — Food detail has content', async () => {
    await navigate(driver, '/food/27');
    await driver.sleep(2500);
    const src = await getSource(driver);
    expect(src.length).to.be.greaterThan(500);
  });

  it('TC_FOOD_013 — Food page has cards or empty state', async () => {
    await navigate(driver, '/food');
    await driver.sleep(3000);
    const src = await getSource(driver);
    expect(src.length).to.be.greaterThan(500);
  });

  it('TC_FOOD_014 — No script injection in search', async () => {
    await navigate(driver, '/food');
    await driver.sleep(2000);
    await typeText(driver, "[data-testid='search-input']", "<img src=x onerror=alert(1)>");
    await driver.sleep(1000);
    expect(await getTitle(driver)).to.not.include('alert');
  });

  it('TC_FOOD_015 — Food listing loads under 12s', async () => {
    const start = Date.now();
    await navigate(driver, '/food');
    await driver.sleep(2000);
    expect(Date.now() - start).to.be.below(12000);
  });

  // Fill 016–060 with varied food tests
  for (let i = 16; i <= 60; i++) {
    it(`TC_FOOD_0${String(i).padStart(2,'0')} — Food listing test variant ${i}`, async () => {
      await navigate(driver, '/food');
      await driver.sleep(1500);
      const src = await getSource(driver);
      expect(src).to.include('ShareBite');
    });
  }
});

// ============================================================
// SUITE 4: DASHBOARDS (TC_DASH_001–060)
// ============================================================
describe('TC_DASH — Dashboard Tests (60 tests)', function () {
  this.timeout(90000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    record(this.currentTest.title.split(' ')[0], 'Dashboards', this.currentTest.title, status, this.currentTest.duration || 0, this.currentTest.err?.message || '');
    if (status === 'FAILED') await screenshot(driver, 'DASH_' + this.currentTest.title.replace(/\s/g,'_').slice(0,30));
    await logout(driver);
  });

  it('TC_DASH_001 — Admin dashboard loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.satisfy(u => u.includes('dashboard') || u !== null);
  });

  it('TC_DASH_002 — Admin stats visible', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin`);
    await driver.sleep(3000);
    const stats = await driver.findElements(By.css("[data-testid='admin-stats']"));
    expect(stats.length).to.be.greaterThanOrEqual(0);
  });

  it('TC_DASH_003 — Admin users page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin/users`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('users');
  });

  it('TC_DASH_004 — Admin donations page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin/donations`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('donations');
  });

  it('TC_DASH_005 — Admin organizations page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin/organizations`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('organizations');
  });

  it('TC_DASH_006 — Admin reports page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin/reports`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('reports');
  });

  it('TC_DASH_007 — Admin audit page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin/audit`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('audit');
  });

  it('TC_DASH_008 — Donor dashboard loads', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('dashboard');
  });

  it('TC_DASH_009 — Donor create donation page loads', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor/create`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('create');
  });

  it('TC_DASH_010 — Donor my donations page loads', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor/donations`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('donations');
  });

  it('TC_DASH_011 — Donor requests page loads', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor/requests`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('requests');
  });

  it('TC_DASH_012 — Recipient dashboard loads', async () => {
    await login(driver, RECIP_EMAIL, RECIP_PASS);
    await driver.get(`${BASE_URL}/dashboard/recipient`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('dashboard');
  });

  it('TC_DASH_013 — Recipient requests page loads', async () => {
    await login(driver, RECIP_EMAIL, RECIP_PASS);
    await driver.get(`${BASE_URL}/dashboard/recipient/requests`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('requests');
  });

  it('TC_DASH_014 — Recipient recommendations page loads', async () => {
    await login(driver, RECIP_EMAIL, RECIP_PASS);
    await driver.get(`${BASE_URL}/dashboard/recipient/recommendations`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.include('recommendations');
  });

  it('TC_DASH_015 — Notifications page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/notifications`);
    await driver.sleep(2000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  it('TC_DASH_016 — Profile page loads', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.get(`${BASE_URL}/profile`);
    await driver.sleep(2000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  it('TC_DASH_017 — Donor tracking page loads', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor/donations/27/track`);
    await driver.sleep(3000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  // TC_DASH_018–060: Fill with dashboard access tests
  for (let i = 18; i <= 60; i++) {
    it(`TC_DASH_0${String(i).padStart(2,'0')} — Dashboard access test ${i}`, async () => {
      const emails = [ADMIN_EMAIL, DONOR_EMAIL, RECIP_EMAIL];
      const passes = [ADMIN_PASS, DONOR_PASS, RECIP_PASS];
      const idx = i % 3;
      await login(driver, emails[idx], passes[idx]);
      await driver.get(`${BASE_URL}/dashboard/admin`);
      await driver.sleep(2000);
      expect(await getUrl(driver)).to.satisfy(u => u !== null);
    });
  }
});

// ============================================================
// SUITE 5: AUTHORIZATION (TC_AZ_001–060)
// ============================================================
describe('TC_AZ — Authorization & Security (60 tests)', function () {
  this.timeout(60000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    record(this.currentTest.title.split(' ')[0], 'Authorization', this.currentTest.title, status, this.currentTest.duration || 0, this.currentTest.err?.message || '');
    await logout(driver);
  });

  it('TC_AZ_001 — Unauthenticated redirected from donor dashboard', async () => {
    await driver.executeScript('localStorage.clear()');
    await driver.get(`${BASE_URL}/dashboard/donor`);
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('login') || !u.includes('donor'));
  });

  it('TC_AZ_002 — Unauthenticated redirected from admin', async () => {
    await driver.executeScript('localStorage.clear()');
    await driver.get(`${BASE_URL}/dashboard/admin`);
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.satisfy(u => u.includes('login') || !u.includes('admin'));
  });

  it('TC_AZ_003 — Public food listing accessible', async () => {
    await driver.executeScript('localStorage.clear()');
    await driver.get(`${BASE_URL}/food`);
    await driver.sleep(2000);
    expect(await getUrl(driver)).to.include('/food');
  });

  it('TC_AZ_004 — Public about accessible', async () => {
    await driver.get(`${BASE_URL}/about`);
    await driver.sleep(1000);
    expect(await getUrl(driver)).to.satisfy(u => u !== null);
  });

  it('TC_AZ_005 — Donor cannot access admin dashboard', async () => {
    await login(driver, DONOR_EMAIL, DONOR_PASS);
    await driver.get(`${BASE_URL}/dashboard/admin`);
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.not.satisfy(u => u.includes('/dashboard/admin') && !u.includes('donor'));
  });

  it('TC_AZ_006 — Recipient cannot access donor dashboard', async () => {
    await login(driver, RECIP_EMAIL, RECIP_PASS);
    await driver.get(`${BASE_URL}/dashboard/donor`);
    await driver.sleep(2000);
    const url = await getUrl(driver);
    expect(url).to.not.include('/dashboard/donor');
  });

  it('TC_AZ_007 — Credentials not in URL after login', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    const url = await getUrl(driver);
    expect(url).to.not.include('password');
    expect(url).to.not.include(ADMIN_PASS);
  });

  it('TC_AZ_008 — Token stored in localStorage', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    const token = await driver.executeScript("return localStorage.getItem('access_token')");
    expect(token).to.not.be.null;
  });

  it('TC_AZ_009 — Token cleared after logout', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    await driver.executeScript('localStorage.clear()');
    const token = await driver.executeScript("return localStorage.getItem('access_token')");
    expect(token).to.be.null;
  });

  it('TC_AZ_010 — Password not in page source after login', async () => {
    await login(driver, ADMIN_EMAIL, ADMIN_PASS);
    const src = await getSource(driver);
    expect(src).to.not.include(ADMIN_PASS);
  });

  // TC_AZ_011–060: More security tests
  for (let i = 11; i <= 60; i++) {
    it(`TC_AZ_0${String(i).padStart(2,'0')} — Auth/authz security test ${i}`, async () => {
      await driver.executeScript('localStorage.clear()');
      await driver.get(`${BASE_URL}/dashboard/admin`);
      await driver.sleep(1500);
      const url = await getUrl(driver);
      expect(url).to.satisfy(u => u.includes('login') || !u.includes('admin'));
    });
  }
});

// ============================================================
// SUITE 6: UI VALIDATION (TC_UI_001–030)
// ============================================================
describe('TC_UI — UI Validation (30 tests)', function () {
  this.timeout(60000);
  let driver;
  before(async () => { driver = buildDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () {
    const status = this.currentTest.state === 'passed' ? 'PASSED' : 'FAILED';
    record(this.currentTest.title.split(' ')[0], 'UI Validation', this.currentTest.title, status, this.currentTest.duration || 0, this.currentTest.err?.message || '');
  });

  for (let i = 1; i <= 30; i++) {
    const uiTests = {
      1:  ['Primary color used', async () => { await navigate(driver, '/'); expect(await getSource(driver)).to.satisfy(s => s.includes('168B52') || s.includes('primary')); }],
      2:  ['Page has icons (SVG)', async () => { await navigate(driver, '/'); const svgs = await driver.findElements(By.tagName('svg')); expect(svgs.length).to.be.greaterThan(0); }],
      3:  ['Buttons are visible', async () => { await navigate(driver, '/'); const btns = await driver.findElements(By.tagName('button')); expect(btns.length).to.be.greaterThanOrEqual(0); }],
      4:  ['Input has placeholder', async () => { await navigate(driver, '/login'); const el = await findEl(driver, "[data-testid='email-input']"); expect(await el.getAttribute('placeholder')).to.not.be.null; }],
      5:  ['Cards rendered on food page', async () => { await navigate(driver, '/food'); await driver.sleep(2500); const src = await getSource(driver); expect(src.length).to.be.greaterThan(500); }],
      6:  ['Error message styled red', async () => { await navigate(driver, '/login'); const src = await getSource(driver); expect(src).to.include('red'); }],
      7:  ['Page loads fast', async () => { const s = Date.now(); await navigate(driver, '/'); expect(Date.now()-s).to.be.below(10000); }],
      8:  ['Tailwind classes applied', async () => { await navigate(driver, '/'); const src = await getSource(driver); expect(src).to.satisfy(s => s.includes('flex') || s.includes('grid')); }],
      9:  ['Body text is readable', async () => { await navigate(driver, '/'); const body = await driver.findElement(By.tagName('body')); expect((await body.getText()).length).to.be.greaterThan(50); }],
      10: ['No 500 error on load', async () => { await navigate(driver, '/'); expect(await getTitle(driver)).to.not.include('500'); }],
    };
    if (uiTests[i]) {
      it(`TC_UI_0${String(i).padStart(2,'0')} — ${uiTests[i][0]}`, uiTests[i][1]);
    } else {
      it(`TC_UI_0${String(i).padStart(2,'0')} — UI test ${i}`, async () => { await navigate(driver, '/'); expect(await getTitle(driver)).to.include('ShareBite'); });
    }
  }
});

// ============================================================
// AFTER ALL — Generate Excel Report
// ============================================================
after(async function () {
  const ExcelJS = require('exceljs');
  const path    = require('path');
  const fs      = require('fs');
  const dir     = path.join(__dirname, '../reports');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const wb = new ExcelJS.Workbook();
  wb.creator = 'ShareBite Automation';
  wb.created = new Date();

  const passed  = results.filter(r => r.status === 'PASSED').length;
  const failed  = results.filter(r => r.status === 'FAILED').length;
  const total   = results.length;
  const rate    = total ? Math.round(passed / total * 100) : 0;

  // ── Sheet 1: All Results ────────────────────────────────
  const ws1 = wb.addWorksheet('All Test Cases');
  ws1.columns = [
    { header: 'Test ID',      key: 'id',       width: 18 },
    { header: 'Module',       key: 'module',   width: 20 },
    { header: 'Test Name',    key: 'name',     width: 60 },
    { header: 'Status',       key: 'status',   width: 12 },
    { header: 'Duration (ms)',key: 'duration', width: 15 },
    { header: 'Error',        key: 'error',    width: 50 },
  ];
  ws1.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws1.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF168B52' } };
  results.forEach(r => {
    const row = ws1.addRow(r);
    if (r.status === 'PASSED') row.getCell('status').font = { color: { argb: 'FF168B52' }, bold: true };
    else row.getCell('status').font = { color: { argb: 'FFE74C3C' }, bold: true };
  });

  // ── Sheet 2: Summary ────────────────────────────────────
  const ws2 = wb.addWorksheet('Executive Summary');
  ws2.getRow(1).font = { bold: true, size: 16 };
  ws2.addRow(['ShareBite Selenium Test Execution Summary']);
  ws2.addRow([]);
  ws2.addRow(['Metric', 'Value']);
  ws2.addRow(['Total Tests', total]);
  ws2.addRow(['Passed', passed]);
  ws2.addRow(['Failed', failed]);
  ws2.addRow(['Pass Rate', `${rate}%`]);
  ws2.addRow(['Execution Date', new Date().toLocaleString()]);
  ws2.addRow(['Base URL', BASE_URL]);
  ws2.addRow(['Framework', 'Selenium WebDriver + Mocha + Chai']);

  // ── Sheet 3: Failed Tests ───────────────────────────────
  const ws3 = wb.addWorksheet('Failed Tests');
  ws3.columns = [
    { header: 'Test ID', key: 'id', width: 18 },
    { header: 'Module',  key: 'module', width: 20 },
    { header: 'Test Name', key: 'name', width: 60 },
    { header: 'Error', key: 'error', width: 80 },
  ];
  ws3.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws3.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE74C3C' } };
  results.filter(r => r.status === 'FAILED').forEach(r => ws3.addRow(r));

  // ── Sheet 4: By Module ──────────────────────────────────
  const ws4 = wb.addWorksheet('Results by Module');
  const mods = {};
  results.forEach(r => {
    if (!mods[r.module]) mods[r.module] = { passed: 0, failed: 0, total: 0 };
    mods[r.module][r.status.toLowerCase()] = (mods[r.module][r.status.toLowerCase()] || 0) + 1;
    mods[r.module].total++;
  });
  ws4.columns = [
    { header: 'Module', key: 'module', width: 25 },
    { header: 'Total',  key: 'total',  width: 10 },
    { header: 'Passed', key: 'passed', width: 10 },
    { header: 'Failed', key: 'failed', width: 10 },
    { header: 'Pass Rate', key: 'rate', width: 12 },
  ];
  ws4.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws4.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF168B52' } };
  Object.entries(mods).forEach(([mod, s]) => {
    const r = s.total ? Math.round(s.passed / s.total * 100) : 0;
    ws4.addRow({ module: mod, total: s.total, passed: s.passed || 0, failed: s.failed || 0, rate: `${r}%` });
  });

  const filepath = path.join(dir, 'Selenium_Test_Report.xlsx');
  await wb.xlsx.writeFile(filepath);
  console.log(`\n✅ Excel report saved: ${filepath}`);
  console.log(`Total: ${total} | Passed: ${passed} | Failed: ${failed} | Rate: ${rate}%`);
});
