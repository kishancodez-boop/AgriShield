import { z } from 'zod';

const optionalTrimmedString = (maxLen: number) =>
  z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    z.string().trim().max(maxLen).optional()
  );

export const registerFarmerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(100, 'Full name cannot exceed 100 characters.'),
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .email('Please enter a valid email address.')
      .max(160, 'Email address is too long.')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters long.')
      .max(128, 'Password cannot exceed 128 characters.')
      .refine((val) => /[A-Za-z]/.test(val) && /[0-9]/.test(val), {
        message: 'Password must contain at least one letter and one number.',
      }),
    confirmPassword: z
      .string({ required_error: 'Please confirm your password.' })
      .min(1, 'Please confirm your password.'),
    phone: optionalTrimmedString(30),
    location: optionalTrimmedString(150),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      });
    }
  });

export const loginFarmerSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required.' })
    .trim()
    .email('Please enter a valid email address.')
    .transform((val) => val.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.')
    .max(128),
});

export type RegisterFarmerInput = z.infer<typeof registerFarmerSchema>;
export type LoginFarmerInput = z.infer<typeof loginFarmerSchema>;
