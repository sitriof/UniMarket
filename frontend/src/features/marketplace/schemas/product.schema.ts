import { z } from 'zod';

const commonProductSchema = z.object({
  title: z.string().trim().min(5).max(150),

  description: z.string().trim().min(20).max(5000),

  price: z.number().int().min(1000).max(100000000),

  categoryId: z.string().trim().min(1).max(100),

  academicFacultyName: z.string().trim().max(120).optional(),
  academicProgramName: z.string().trim().max(120).optional(),
  academicSubjectName: z.string().trim().max(150).optional(),

  academicProgramId: z.string().uuid().optional(),

  subjectId: z.string().uuid().optional(),

  recommendedSemester: z.number().int().min(1).max(12).optional(),

  topics: z.array(z.string().trim().min(1).max(100)).max(15).default([]),

  attributes: z
    .record(z.string().max(100), z.string().trim().max(500))
    .default({})
    .refine((attributes) => Object.keys(attributes).length <= 20, 'Demasiados atributos.'),
});

const physicalProductSchema = commonProductSchema.extend({
  type: z.literal('physical'),

  condition: z.enum(['new', 'like-new', 'good', 'fair']),

  stock: z.number().int().min(1).max(1000),

  defects: z.string().trim().max(1000).optional(),
});

const digitalProductSchema = commonProductSchema.extend({
  type: z.literal('digital'),

  resourceType: z.enum([
    'class-notes',
    'study-guide',
    'solved-exercises',
    'practice-workshop',
    'mock-exam',
    'programming-material',
    'concept-map',
    'summary',
    'presentation',
    'other',
  ]),

  fileFormat: z.enum(['PDF', 'ZIP', 'DOCX', 'XLSX', 'PPTX']),

  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),

  language: z.string().trim().min(2).max(50).default('Español'),

  pageCount: z.number().int().min(1).max(10000).optional(),

  exerciseCount: z.number().int().min(1).max(10000).optional(),
});

export const createProductSchema = z.discriminatedUnion('type', [
  physicalProductSchema,
  digitalProductSchema,
]);

export type CreateProductInput = z.infer<typeof createProductSchema>;
