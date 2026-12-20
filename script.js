"use strict";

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
const formatter = new Intl.NumberFormat("en-US");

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
    error = "Enter a non-negative revenue in decimal notation with up to two decimal places.";
  } else if (orderValue === null || orderValue === 0n) {
    invalidInput = orderValueInput;
    error = "Enter a positive average order value in decimal notation with up to two decimal places.";
  } else if (leadRate === 0) {
    invalidInput = leadRateInput;
    error = "Lead response rate must be greater than zero.";
  } else if (prospectRate === 0) {
    invalidInput = prospectRateInput;
    error = "Prospect response rate must be greater than zero.";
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
updateForecast();
