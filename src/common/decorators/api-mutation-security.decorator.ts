import { ApiSecurity } from '@nestjs/swagger';

export const ApiMutationSecurity = () => ApiSecurity('csrfToken');
