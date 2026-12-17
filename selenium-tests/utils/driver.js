'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const HEADLESS  = process.env.HEADLESS !== 'false';
const TIMEOUT   = 15000;

function buildDriver() {
  const opts = new chrome.Options();
  if (HEADLESS) {
    opts.addArguments('--headless=new');
  }
  opts.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1366,768',
    '--log-level=3'
  );
  return new Builder().forBrowser('chrome').setChromeOptions(opts).build();
}

async function navigate(driver, path = '/') {
  await driver.get(`${BASE_URL}${path}`);
  await driver.wait(
    () => driver.executeScript('return document.readyState === "complete"'),
    TIMEOUT
  );
}

async function findEl(driver, css, timeout = TIMEOUT) {
  return driver.wait(until.elementLocated(By.css(css)), timeout);
}

async function findXpath(driver, xpath, timeout = TIMEOUT) {
  return driver.wait(until.elementLocated(By.xpath(xpath)), timeout);
}

async function typeText(driver, css, text) {
  const el = await findEl(driver, css);
  await el.clear();
  await el.sendKeys(text);
}

async function click(driver, css) {
  const el = await findEl(driver, css);
  await driver.wait(until.elementIsEnabled(el), TIMEOUT);
  await el.click();
}

async function getUrl(driver) { return driver.getCurrentUrl(); }
async function getTitle(driver) { return driver.getTitle(); }
async function getSource(driver) { return driver.getPageSource(); }

async function screenshot(driver, name) {
  const fs = require('fs');
  const dir = require('path').join(__dirname, '../reports/screenshots');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const data = await driver.takeScreenshot();
  fs.writeFileSync(`${dir}/${name}_${Date.now()}.png`, data, 'base64');
}

async function login(driver, email, password) {
  await navigate(driver, '/login');
  await typeText(driver, "[data-testid='email-input']", email);
  await typeText(driver, "[data-testid='password-input']", password);
  await click(driver, "[data-testid='login-button']");
  await driver.sleep(2500);
}

async function logout(driver) {
  await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
}

module.exports = {
  buildDriver, navigate, findEl, findXpath, typeText, click,
  getUrl, getTitle, getSource, screenshot, login, logout,
  BASE_URL, TIMEOUT, By, until, Key,
};
