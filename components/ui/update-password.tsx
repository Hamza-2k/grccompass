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
import {UpdatePassword} from "@/app/auth/actions"
import {useActionState} from 'react'

export function Update_passwordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
    const initialState = {error: null as string | null}
    const [state, formAction] = useActionState(UpdatePassword, initialState);


  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Update Password</CardTitle>
          
        </CardHeader>
        <CardContent>
          <form action={formAction}>
            <FieldGroup>
             
              <Field>
                <Field className="grid grid-cols-2 gap-4" 
                >
                  <Field>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <Input name="password" id="password" type="password" required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Confirm Password
                    </FieldLabel>
                    <Input name="confirmPassword" id="confirm-password" type="password" required />

                  </Field>
                                      {state?.error && <p>{state.error}</p>}

                </Field>
                <FieldDescription>
                  Must be at least 8 characters long.
                </FieldDescription>
              </Field>


              <Field>
                <Button type="submit"
                
                >Update  </Button>
              
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      
    </div>
  )
}
