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
    chartNotice: "The chart illustrates a cumulative target distributed evenly over the campaign days.",
    monthlyForecast: "Monthly forecast",
    chartMissing: "Choose both dates to see the chart.",
    chartInvalidDates: "Correct the campaign dates to see the chart.",
    chartInvalidForecast: "Correct the calculation inputs to see the chart.",
    funnelHeading: "Target funnel",
    funnelDescription: "Target counts relative to the number of prospects.",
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
    dateLimit: "The campaign can span at most 60 calendar months.",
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
    chartNotice: "Графиката показва илюстративна натрупана цел, разпределена равномерно по дните на кампанията.",
    monthlyForecast: "Месечна прогноза",
    chartMissing: "Изберете двете дати, за да видите графиката.",
    chartInvalidDates: "Коригирайте датите на кампанията, за да видите графиката.",
    chartInvalidForecast: "Коригирайте входните стойности, за да видите графиката.",
    funnelHeading: "Фуния на целите",
    funnelDescription: "Брой цели спрямо броя контакти.",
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
    dateLimit: "Кампанията може да обхваща най-много 60 календарни месеца.",
    period: "Период на кампанията",
  },
};

const languageInput = document.getElementById("language");
const currencyInput = document.getElementById("currency");
const startInput = document.getElementById("campaign-start");
const endInput = document.getElementById("campaign-end");
const dateError = document.getElementById("date-error");
const campaignPeriod = document.getElementById("campaign-period");
const chartStatus = document.getElementById("chart-status");
const chartRows = document.getElementById("chart-rows");
const funnelItems = ["prospects", "leads", "customers"].map((key) => ({
  key,
  bar: document.getElementById(`funnel-${key}-bar`),
  output: document.getElementById(`funnel-${key}-value`),
}));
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
const dayMilliseconds = 24 * 60 * 60 * 1000;
const maxChartMonths = 60;
let forecastValues = null;

function getMonthCount(start, end) {
  return (end.getUTCFullYear() - start.getUTCFullYear()) * 12
    + end.getUTCMonth() - start.getUTCMonth() + 1;
}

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
  } else if (getMonthCount(new Date(startInput.valueAsNumber), new Date(endInput.valueAsNumber)) > maxChartMonths) {
    endInput.setAttribute("aria-invalid", "true");
    dateError.textContent = text.dateLimit;
  } else {
    const locale = languageInput.value === "bg" ? "bg-BG" : "en-US";
    const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
    const start = formatter.format(new Date(startInput.valueAsNumber));
    const end = formatter.format(new Date(endInput.valueAsNumber));
    campaignPeriod.textContent = `${text.period}: ${start} – ${end}`;
  }

  dateError.hidden = !dateError.textContent;
  updateChart();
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

function barWidth(value, maximum) {
  return maximum === 0n ? "0%" : `${Number(value * 10000n / maximum) / 100}%`;
}

function updateFunnel() {
  const locale = languageInput.value === "bg" ? "bg-BG" : "en-US";
  const formatter = new Intl.NumberFormat(locale);
  funnelItems.forEach(({ key, bar, output }) => {
    bar.style.width = forecastValues ? barWidth(forecastValues[key], forecastValues.prospects) : "0%";
    output.textContent = forecastValues ? formatter.format(forecastValues[key]) : "—";
  });
}

function updateChart() {
  const text = translations[languageInput.value];
  chartRows.replaceChildren();
  chartStatus.hidden = false;

  if (!dateError.hidden) {
    chartStatus.textContent = text.chartInvalidDates;
    return;
  }
  if (!startInput.value || !endInput.value) {
    chartStatus.textContent = text.chartMissing;
    return;
  }
  if (!forecastValues) {
    chartStatus.textContent = text.chartInvalidForecast;
    return;
  }

  chartStatus.hidden = true;
  chartStatus.textContent = "";
  const locale = languageInput.value === "bg" ? "bg-BG" : "en-US";
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  const numberFormatter = new Intl.NumberFormat(locale);
  const start = new Date(startInput.valueAsNumber);
  const end = new Date(endInput.valueAsNumber);
  const monthCount = getMonthCount(start, end);
  const totalDays = BigInt((end.getTime() - start.getTime()) / dayMilliseconds + 1);
  const month = new Date(start.getTime());
  month.setUTCDate(1);

  for (let index = 0; index < monthCount; index += 1) {
    let monthEnd = end.getTime();
    if (index < monthCount - 1) {
      const nextMonth = new Date(month.getTime());
      nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
      monthEnd = nextMonth.getTime() - dayMilliseconds;
    }

    const elapsedDays = BigInt((monthEnd - start.getTime()) / dayMilliseconds + 1);
    const values = {
      prospects: divideRoundingUp(forecastValues.prospects * elapsedDays, totalDays),
      leads: divideRoundingUp(forecastValues.leads * elapsedDays, totalDays),
      customers: divideRoundingUp(forecastValues.customers * elapsedDays, totalDays),
    };

    const row = document.createElement("li");
    row.className = "chart-row";
    const monthLabel = document.createElement("span");
    monthLabel.className = "chart-month";
    monthLabel.textContent = monthFormatter.format(month);
    const bars = document.createElement("div");
    bars.className = "chart-bars";
    bars.setAttribute("aria-hidden", "true");
    const valueLabel = document.createElement("span");
    valueLabel.className = "chart-values";
    valueLabel.textContent = ["prospects", "leads", "customers"]
      .map((key) => `${text[key]}: ${numberFormatter.format(values[key])}`).join(" · ");

    ["prospects", "leads", "customers"].forEach((key) => {
      const bar = document.createElement("span");
      bar.className = `chart-bar chart-bar-${key}`;
      bar.style.width = barWidth(values[key], forecastValues.prospects);
      bars.append(bar);
    });

    row.append(monthLabel, bars, valueLabel);
    chartRows.append(row);
    if (index < monthCount - 1) {
      month.setUTCMonth(month.getUTCMonth() + 1);
    }
  }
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
    forecastValues = null;
    updateFunnel();
    updateChart();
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
  forecastValues = { customers, leads, prospects };
  updateFunnel();
  updateChart();
}

inputs.forEach((input) => input.addEventListener("input", updateForecast));
[startInput, endInput].forEach((input) => input.addEventListener("input", updateDates));
languageInput.addEventListener("change", updateSettings);
currencyInput.addEventListener("change", updateSettings);
updateSettings();
