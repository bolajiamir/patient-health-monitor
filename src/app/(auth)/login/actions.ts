'use server'

import { AuthError } from 'next-auth'
import {signIn} from '@/auth'
import { redirect } from 'next/navigation'

export type LoginState = {error?: string}

export async function loginAction(_prev: LoginState, formData: FormData):
Promise<LoginState> {
  try {
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo: '/dashboard'      
    })
    return {}
  } catch (error) {
    if (error instanceof AuthError) return {error: "Invalid email or password"}
    throw error
  }
}
