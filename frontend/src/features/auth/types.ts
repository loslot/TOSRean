export type LoginInput = { email: string; password: string };

export type RegisterInput = LoginInput & {
  full_name: string;
  phone_number: string;
  password_confirmation: string;
  is_adult_confirmed: true;
};

export type ChangePasswordInput = { current_password: string; password: string; password_confirmation: string };
