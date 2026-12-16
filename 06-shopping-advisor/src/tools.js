import { tool } from "langchain";
import { z } from "zod";
import { logTool } from "./agent.js";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "./catalog.js";

const productName = z.string().min(1).describe("Full or partial product name");

export const storeTools = [
  tool(async (args) => logTool("search_product", args, searchProduct(args.productName)), {
    name: "search_product",
    description: "Look up a product in OUR store: price, RAM and stock.",
    schema: z.object({ productName }),
  }),
  tool(async (args) => logTool("filter_products", args, filterProducts(args)), {
    name: "filter_products",
    description: "List products in OUR store by category, with optional inclusive price and RAM limits.",
    schema: z.object({
      category: z.string().min(1).describe("laptop or accessories"),
      maxPrice: z.number().nonnegative().optional().describe("Highest price in INR, inclusive"),
      minRamGB: z.number().positive().optional().describe("Smallest RAM in GB, inclusive"),
    }),
  }),
  tool(async (args) => logTool("check_stock", args, checkStock(args.productName)), {
    name: "check_stock",
    description: "Check whether a product is available in OUR store.",
    schema: z.object({ productName }),
  }),
  tool(async (args) => logTool("calculate_bundle", args, calculateBundle(args.items, args.budget)), {
    name: "calculate_bundle",
    description: "Add up the price of several store products and check stock and budget.",
    schema: z.object({
      items: z.array(z.object({ productName, quantity: z.number().int().positive() })).min(1),
      budget: z.number().nonnegative().optional().describe("Budget in INR"),
    }),
  }),
];
