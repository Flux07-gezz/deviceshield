import { IsEmail, IsString, MinLength } from 'class-validator';

// Note: no `role` field here on purpose — self-registration must never let
// a caller pick ADJUSTER and escalate their own privileges.
export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
