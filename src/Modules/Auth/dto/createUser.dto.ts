import { GenderEnum, ProviderEnum } from 'src/Common/Enums/user.enum';
import z from 'zod';

export const createUserSchema = z
  .strictObject({
    firstName: z.string().min(2).max(20),
    lastName: z.string().min(2).max(20),
    email: z.email(),
    password: z.string(),
    confirmPassword: z.string(),
    gender: z.enum(GenderEnum).optional(),
    provider: z.enum(ProviderEnum).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password and confirmPassword do not match',
    path: ['confirmPassword'],
  });
export type CreateUserDto = z.infer<typeof createUserSchema>;

export const resendOtpSchema = z.strictObject({
  email: z.email(),
});
export type resendOtpDto = z.infer<typeof resendOtpSchema>;

export const confirmEmailSchema = z.strictObject({
  email: z.email(),
  otp: z.string().regex(/^\d{6}$/),
});
export type confirmEmailDto = z.infer<typeof confirmEmailSchema>;

export const logInSchema = z.strictObject({
  email: z.email(),
  password: z.string(),
});
export type logInDto = z.infer<typeof logInSchema>;
