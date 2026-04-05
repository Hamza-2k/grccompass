"use client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ForgotPassword } from "@/app/auth/actions"
import {useActionState} from 'react'

export function ForgetForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
      const initialState = {error: null as string | null, success: null as string | null}

      const [state, formAction] = useActionState(ForgotPassword, initialState);
  
  return (
    <div className={cn("fw-full max-w-md mx-auto", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="font-bold">Forgot Password?</CardTitle>
          <CardDescription>
            Enter your email below to reset your password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email Address</FieldLabel>
                <Input
                  name="email"
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
             
              <Field>
                <Button type="submit">
                  Login
                </Button>
                {/* <Button variant="outline" type="button">
                  Login with Google
                </Button> */}
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="/signup">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
