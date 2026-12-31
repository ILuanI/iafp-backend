import { IsUrl, type ValidationOptions } from 'class-validator';

export function IsHttpUrl(validationOptions?: ValidationOptions) {
  return IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false,
    },
    validationOptions,
  );
}
