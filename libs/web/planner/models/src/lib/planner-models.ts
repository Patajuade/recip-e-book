import type { components } from '@recip-e-book/web-shared-api-types';

type Schemas = components['schemas'];

// Generated from the API's OpenAPI document (web-shared-api-types), named for the app.

// Read models: responses of GET /api/meal-moments and GET /api/plan-entries.
export type MealMoment = Schemas['MealMomentSummary'];
export type PlanEntry = Schemas['PlanEntryDetails'];

// Write model: body of POST /api/plan-entries and PUT /api/plan-entries/{id}.
export type PlanEntryInput = Schemas['PlanEntryInput'];

// Write model: body of POST /api/meal-moments and PUT /api/meal-moments/{id}.
export type MealMomentInput = Schemas['MealMomentInput'];
