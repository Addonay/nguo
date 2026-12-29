import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";

const http = httpRouter();

// Lazy, so the first push works before BETTER_AUTH_SECRET is set.
authComponent.registerRoutesLazy(http, createAuth, { cors: true });

export default http;
