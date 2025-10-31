/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as analytics from "../analytics.js";
import type * as auth_auth from "../auth/auth.js";
import type * as characterImages from "../characterImages.js";
import type * as chat from "../chat.js";
import type * as customCharacters from "../customCharacters.js";
import type * as http from "../http.js";
import type * as openrouter from "../openrouter.js";
import type * as stats from "../stats.js";
import type * as userMetrics from "../userMetrics.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  analytics: typeof analytics;
  "auth/auth": typeof auth_auth;
  characterImages: typeof characterImages;
  chat: typeof chat;
  customCharacters: typeof customCharacters;
  http: typeof http;
  openrouter: typeof openrouter;
  stats: typeof stats;
  userMetrics: typeof userMetrics;
  users: typeof users;
}>;
declare const fullApiWithMounts: typeof fullApi;

export declare const api: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "internal">
>;

export declare const components: {};
