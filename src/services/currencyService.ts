// Currency conversion service using exchange rate API
import axios from 'axios';

// Free exchange rate API endpoint
const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest';

// Supported currencies for conversion
export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD'];

/**
 * Convert an amount from one currency to another using live exchange rates
 * @param amount - The amount to convert
 * @param baseCurrency - The source currency code (e.g., 'INR')
 * @param targetCurrency - The target currency code (e.g., 'USD')
 * @returns The converted amount
 */
export const convertCurrency = async (
    amount: number,
    baseCurrency: string,
    targetCurrency: string
): Promise<number> => {
    try {
        // If same currency, no conversion needed
        if (baseCurrency === targetCurrency) {
            return amount;
        }

        // Fetch exchange rates for the base currency
        const response = await axios.get(`${API_BASE_URL}/${baseCurrency}`);
        const rates = response.data.rates;

        // Get the exchange rate for target currency
        const rate = rates[targetCurrency];
        if (!rate) {
            throw new Error(`Exchange rate not found for ${targetCurrency}`);
        }

        // Calculate and return converted amount
        const convertedAmount = amount * rate;
        return Math.round(convertedAmount * 100) / 100; // Round to 2 decimal places
    } catch (error) {
        console.error('Currency conversion error:', error);
        throw error;
    }
};

/**
 * Get current exchange rates for a base currency
 * @param baseCurrency - The base currency code
 * @returns Object with exchange rates for all currencies
 */
export const getExchangeRates = async (
    baseCurrency: string
): Promise<Record<string, number>> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/${baseCurrency}`);
        return response.data.rates;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        throw error;
    }
};
