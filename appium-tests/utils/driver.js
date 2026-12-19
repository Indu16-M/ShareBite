 'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { remote } = require('webdriverio');

const CONFIG = {
  hostname: process.env.APPIUM_HOST || 'localhost',
  port: parseInt(process.env.APPIUM_PORT || '4723'),
  path: '/wd/hub',
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:appPackage': process.env.APP_PACKAGE || 'com.sharebite.sharebite',
    'appium:appActivity': process.env.APP_ACTIVITY || '.MainActivity',
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:newCommandTimeout': 60,
  },
};

async function buildDriver() {
  return remote(CONFIG);
}

async function findById(driver, id, timeout = 15000) {
  const el = await driver.$(`android=new UiSelector().resourceId("${id}")`);
  await el.waitForDisplayed({ timeout });
  return el;
}

async function findByText(driver, text, timeout = 15000) {
  const el = await driver.$(`android=new UiSelector().text("${text}")`);
  await el.waitForDisplayed({ timeout });
  return el;
}

async function findByContainsText(driver, text, timeout = 15000) {
  const el = await driver.$(`android=new UiSelector().textContains("${text}")`);
  await el.waitForDisplayed({ timeout });
  return el;
}

async function findByClass(driver, className, timeout = 15000) {
  const el = await driver.$(`android=new UiSelector().className("${className}")`);
  await el.waitForDisplayed({ timeout });
  return el;
}

async function typeText(driver, el, text) {
  await el.clearValue();
  await el.setValue(text);
}

async function tap(driver, el) {
  await el.click();
}

async function scroll(driver, direction = 'down') {
  const { width, height } = await driver.getWindowSize();
  if (direction === 'down') {
    await driver.touchAction([
      { action: 'press', x: width / 2, y: height * 0.7 },
      { action: 'moveTo', x: width / 2, y: height * 0.3 },
      { action: 'release' },
    ]);
  }
}

async function screenshot(driver, name) {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(__dirname, '../reports/screenshots');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const data = await driver.takeScreenshot();
  fs.writeFileSync(`${dir}/${name}_${Date.now()}.png`, data, 'base64');
}

async function getPageSource(driver) {
  return driver.getPageSource();
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  buildDriver,
  findById, findByText, findByContainsText, findByClass,
  typeText, tap, scroll, screenshot, getPageSource, sleep,
  CONFIG,
};
