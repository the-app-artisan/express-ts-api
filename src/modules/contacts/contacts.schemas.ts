import * as z from 'zod';

export const createContactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const updateContactSchema = createContactSchema.partial();

export const contactsPaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const contactsSearchSchema = contactsPaginationSchema.extend({
  term: z.string().trim().min(1, 'Search term is required'),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type ContactsPaginationInput = z.infer<typeof contactsPaginationSchema>;
export type ContactsSearchInput = z.infer<typeof contactsSearchSchema>;
