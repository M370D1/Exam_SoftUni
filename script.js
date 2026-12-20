"use strict";

const translations = {
  en: {
    subtitle: "Estimate the contacts needed to reach your revenue goal.",
    settings: "Campaign settings",
    language: "Language",
    currency: "Currency",
    usd: "US Dollar (USD)",
    eur: "Euro (EUR)",
    bgn: "Bulgarian Lev (BGN)",
    currencyHint: "Changing currency does not convert the amounts.",
    campaignStart: "Campaign start",
    campaignEnd: "Campaign end",
    totalRevenue: "Total revenue",
    averageOrder: "Average order value",
    forecast: "Campaign forecast",
    chartNotice: "The campaign chart will be added in a later step.",
    monthlyForecast: "Monthly forecast",
    chartSoon: "Chart coming soon.",
    results: "Results",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    responseRates: "Response rates",
    leadRate: "Lead response rate",
    prospectRate: "Prospect response rate",
    revenueError: "Enter a non-negative revenue in decimal notation with up to two decimal places.",
    orderError: "Enter a positive average order value in decimal notation with up to two decimal places.",
    leadRateError: "Lead response rate must be greater than zero.",
    prospectRateError: "Prospect response rate must be greater than zero.",
    dateHint: "Choose both dates to set the campaign period.",
    dateMissing: "Enter both a start and an end date.",
    dateInvalid: "Enter valid campaign dates.",
    dateOrder: "The end date must not be before the start date.",
    period: "Campaign period",
  },
  bg: {
    subtitle: "Изчислете необходимите контакти за целевия оборот.",
    settings: "Настройки на кампанията",
    language: "Език",
    currency: "Валута",
    usd: "Щатски долар (USD)",
    eur: "Евро (EUR)",
    bgn: "Български лев (BGN)",
    currencyHint: "Смяната на валутата не превалутира сумите.",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Целеви оборот",
    averageOrder: "Средна стойност на поръчката",
    forecast: "Прогноза за кампанията",
    chartNotice: "Графиката на кампанията ще бъде добавена на следващ етап.",
    monthlyForecast: "Месечна прогноза",
    chartSoon: "Графиката предстои.",
    results: "Резултати",
    prospects: "Контакти",
    leads: "Потенциални клиенти",
    customers: "Клиенти",
    responseRates: "Проценти на отговорите",
    leadRate: "Процент на отговорите от потенциални клиенти",
    prospectRate: "Процент на отговорите от контакти",
    revenueError: "Въведете неотрицателен оборот в десетичен формат с до два знака след запетаята.",
    orderError: "Въведете положителна средна поръчка в десетичен формат с до два знака след запетаята.",
    leadRateError: "Процентът на отговорите от потенциални клиенти трябва да е над нула.",
    prospectRateError: "Процентът на отговорите от контакти трябва да е над нула.",
    dateHint: "Изберете начална и крайна дата на кампанията.",
    dateMissing: "Въведете начална и крайна дата.",
    dateInvalid: "Въведете валидни дати на кампанията.",
    dateOrder: "Крайната дата не може да е преди началната.",
    period: "Период на кампанията",
  },
};

const languageInput = document.getElementById("language");
const currencyInput = document.getElementById("currency");
const startInput = document.getElementById("campaign-start");
const endInput = document.getElementById("campaign-end");
const dateError = document.getElementById("date-error");
const campaignPeriod = document.getElementById("campaign-period");
const revenueInput = document.getElementById("total-revenue");
const orderValueInput = document.getElementById("average-order-value");
const leadRateInput = document.getElementById("lead-response-rate");
const prospectRateInput = document.getElementById("prospect-response-rate");
const leadRateOutput = document.getElementById("lead-rate-output");
const prospectRateOutput = document.getElementById("prospect-rate-output");
const customersOutput = document.getElementById("customers-result");
const leadsOutput = document.getElementById("leads-result");
const prospectsOutput = document.getElementById("prospects-result");
const errorOutput = document.getElementById("calculation-error");
const inputs = [revenueInput, orderValueInput, leadRateInput, prospectRateInput];
const results = [customersOutput, leadsOutput, prospectsOutput];

function updateDates() {
  const text = translations[languageInput.value];
  const dateInputs = [startInput, endInput];
  dateInputs.forEach((input) => input.removeAttribute("aria-invalid"));
  dateError.hidden = true;
  dateError.textContent = "";
  campaignPeriod.textContent = "";

  if (dateInputs.some((input) => input.validity.badInput)) {
    dateInputs.filter((input) => input.validity.badInput)
      .forEach((input) => input.setAttribute("aria-invalid", "true"));
    dateError.textContent = text.dateInvalid;
  } else if (!startInput.value && !endInput.value) {
    campaignPeriod.textContent = text.dateHint;
  } else if (!startInput.value || !endInput.value) {
    const missingInput = startInput.value ? endInput : startInput;
    missingInput.setAttribute("aria-invalid", "true");
    dateError.textContent = text.dateMissing;
  } else if (!Number.isFinite(startInput.valueAsNumber) || !Number.isFinite(endInput.valueAsNumber)) {
    dateInputs.forEach((input) => input.setAttribute("aria-invalid", "true"));
    dateError.textContent = text.dateInvalid;
  } else if (endInput.valueAsNumber < startInput.valueAsNumber) {
    endInput.setAttribute("aria-invalid", "true");
    dateError.textContent = text.dateOrder;
  } else {
    const locale = languageInput.value === "bg" ? "bg-BG" : "en-US";
    const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
    const start = formatter.format(new Date(startInput.valueAsNumber));
    const end = formatter.format(new Date(endInput.valueAsNumber));
    campaignPeriod.textContent = `${text.period}: ${start} – ${end}`;
  }

  dateError.hidden = !dateError.textContent;
}

function updateSettings() {
  const language = languageInput.value;
  const text = translations[language];
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = text[element.dataset.i18n];
  });
  document.querySelectorAll(".currency-code").forEach((element) => {
    element.textContent = currencyInput.value;
  });
  updateDates();
  updateForecast();
}

function parseAmount(input) {
  const match = input.value.match(/^(\d*)(?:\.(\d{1,2}))?$/);
  if (!match || !input.validity.valid) {
    return null;
  }

  return BigInt(match[1] || "0") * 100n + BigInt((match[2] || "").padEnd(2, "0"));
}

function divideRoundingUp(numerator, denominator) {
  return (numerator + denominator - 1n) / denominator;
}

function updateForecast() {
  const text = translations[languageInput.value];
  const locale = languageInput.value === "bg" ? "bg-BG" : "en-US";
  const formatter = new Intl.NumberFormat(locale);
  const revenue = parseAmount(revenueInput);
  const orderValue = parseAmount(orderValueInput);
  const leadRate = Number(leadRateInput.value);
  const prospectRate = Number(prospectRateInput.value);

  leadRateOutput.textContent = `${leadRate}%`;
  prospectRateOutput.textContent = `${prospectRate}%`;
  inputs.forEach((input) => input.removeAttribute("aria-invalid"));

  let invalidInput;
  let error;
  if (revenue === null) {
    invalidInput = revenueInput;
    error = text.revenueError;
  } else if (orderValue === null || orderValue === 0n) {
    invalidInput = orderValueInput;
    error = text.orderError;
  } else if (leadRate === 0) {
    invalidInput = leadRateInput;
    error = text.leadRateError;
  } else if (prospectRate === 0) {
    invalidInput = prospectRateInput;
    error = text.prospectRateError;
  }

  if (error) {
    invalidInput.setAttribute("aria-invalid", "true");
    errorOutput.textContent = error;
    errorOutput.hidden = false;
    results.forEach((result) => { result.textContent = "—"; });
    return;
  }

  errorOutput.hidden = true;
  errorOutput.textContent = "";
  const customers = divideRoundingUp(revenue, orderValue);
  const leads = divideRoundingUp(customers * 100n, BigInt(leadRate));
  const prospects = divideRoundingUp(leads * 100n, BigInt(prospectRate));

  customersOutput.textContent = formatter.format(customers);
  leadsOutput.textContent = formatter.format(leads);
  prospectsOutput.textContent = formatter.format(prospects);
}

inputs.forEach((input) => input.addEventListener("input", updateForecast));
[startInput, endInput].forEach((input) => input.addEventListener("input", updateDates));
languageInput.addEventListener("change", updateSettings);
currencyInput.addEventListener("change", updateSettings);
updateSettings();
