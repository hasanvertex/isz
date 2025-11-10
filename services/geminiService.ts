
import { GoogleGenAI, Type } from "@google/genai";
import { ExpenseCategory, PaymentMethod } from "../types.ts";

// Lazily initialize the AI client
let ai: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
    if (!ai) {
        // The API key is expected to be available in the environment.
        if (!process.env.API_KEY) {
            console.error("Gemini API key is not available in process.env.API_KEY.");
            throw new Error("Gemini API key is not available.");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
}


const receiptSchema = {
    type: Type.OBJECT,
    properties: {
        vendorName: {
            type: Type.STRING,
            description: "The name of the store or vendor.",
        },
        transactionDate: {
            type: Type.STRING,
            description: "The date of the transaction in YYYY-MM-DD format.",
        },
        totalAmount: {
            type: Type.NUMBER,
            description: "The final total amount paid.",
        },
        categorySuggestion: {
            type: Type.STRING,
            description: `Suggest a category from this list: ${Object.values(ExpenseCategory).join(', ')}`,
        },
        description: {
            type: Type.STRING,
            description: "A brief, one-line summary of the items purchased.",
        }
    },
    required: ["vendorName", "transactionDate", "totalAmount", "categorySuggestion", "description"]
};

export async function extractDataFromReceipt(base64Image: string, mimeType: string) {
    // FIX: Corrected date format in prompt to YYYY-MM-DD to match schema.
    const prompt = `
        Analyze the provided receipt image. Extract the vendor name, transaction date, and the final total amount.
        Also, suggest a relevant expense category and provide a brief description of the items.
        Ensure the date is formatted as YYYY-MM-DD.
    `;

    try {
        const aiClient = getAiClient(); // Get the initialized client
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                ],
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: receiptSchema,
            }
        });
        
        const text = response.text;
        if (!text) {
            console.error("Gemini API returned no text in response for receipt.", response);
            throw new Error("Failed to get a valid text response from the AI service for receipt processing.");
        }
        const jsonText = text.trim();
        const data = JSON.parse(jsonText);
        
        return data as {
            vendorName: string;
            transactionDate: string;
            totalAmount: number;
            categorySuggestion: string;
            description: string;
        };

    } catch (error) {
        console.error("Error processing receipt with Gemini API:", error);
        throw new Error("Failed to extract data from receipt.");
    }
}

const paymentProofSchema = {
    type: Type.OBJECT,
    properties: {
        amount: {
            type: Type.NUMBER,
            description: "The final total amount of the payment.",
        },
        paymentDate: {
            type: Type.STRING,
            description: "The date of the transaction in YYYY-MM-DD format.",
        },
        transactionId: {
            type: Type.STRING,
            description: "The transaction ID, reference number, or any unique identifier for the payment.",
        },
        paymentMethodSuggestion: {
            type: Type.STRING,
            description: `Suggest a payment method from this list: ${Object.values(PaymentMethod).join(', ')}.`,
        },
        senderInfo: {
            type: Type.STRING,
            description: "The name of the sender or the bank name from where the payment was made.",
        },
        receiverAccount: {
            type: Type.STRING,
            description: "The account number, card number, or identifier of the receiver.",
        },
    },
    required: ["amount", "paymentDate"]
};


export async function extractDataFromPaymentProof(base64Image: string, mimeType: string) {
    const prompt = `
        Analyze the provided payment proof image (e.g., a bank transfer screenshot or receipt). 
        Extract the following details: 
        - The total amount paid.
        - The date of the payment in YYYY-MM-DD format.
        - A unique transaction ID or reference number.
        - The sender's name or bank.
        - The receiver's account number or identifier.
        - Suggest a payment method from the allowed list.
        If a field is not present, return an empty string or null for it, but always return the amount and date if found.
    `;

    try {
        const aiClient = getAiClient();
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                ],
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: paymentProofSchema,
            }
        });

        const text = response.text;
        if (!text) {
            console.error("Gemini API returned no text in response for payment proof.", response);
            throw new Error("Failed to get a valid text response from the AI service for payment proof processing.");
        }
        const jsonText = text.trim();
        const data = JSON.parse(jsonText);

        return data as {
            amount: number;
            paymentDate: string;
            transactionId?: string;
            paymentMethodSuggestion?: string;
            senderInfo?: string;
            receiverAccount?: string;
        };

    } catch (error) {
        console.error("Error processing payment proof with Gemini API:", error);
        throw new Error("Failed to extract data from payment proof.");
    }
}