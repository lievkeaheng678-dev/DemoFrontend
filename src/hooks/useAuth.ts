import { useMutation } from "@tanstack/react-query"
import { authLogin, type LoginPayload } from "@/services/auth.service"

export const useAuthLogin = () => {
  return useMutation({
    mutationFn: ({ request }: { request: LoginPayload }) => authLogin(request),
  })
}
