import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createSignature, getAllSignatures, getSignatureCount } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  petition: router({
    sign: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        email: z.string().email("Email inválido"),
        message: z.string().optional(),
        country: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          await createSignature(input);
          return { success: true };
        } catch (error: any) {
          if (error.code === "ER_DUP_ENTRY") {
            throw new TRPCError({
              code: "CONFLICT",
              message: "Este email já foi assinado",
            });
          }
          throw error;
        }
      }),
    getAll: publicProcedure.query(async () => {
      return await getAllSignatures();
    }),
    getCount: publicProcedure.query(async () => {
      return await getSignatureCount();
    }),
  }),
});

export type AppRouter = typeof appRouter;
