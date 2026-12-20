import z from "zod";

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1),
});

export const signupSchema = loginSchema.extend({
  username: z.string().trim().min(1),
});
