import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  BadRequestException,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import {
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  resolveUploadDir,
} from './uploads.config.js';

type UploadedFileData = {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
};

const IMAGE_FORMAT_ERROR =
  'Formato de imagen no permitido. Usa JPG, PNG, WEBP, GIF o AVIF.';
const DOCUMENT_FORMAT_ERROR =
  'Formato de archivo no permitido. Usa PDF, JPG, PNG, WEBP, GIF o AVIF.';

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly config: ConfigService) {}

  @Post('image')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1 },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
          callback(new BadRequestException(IMAGE_FORMAT_ERROR), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadImage(
    @UploadedFile() file: UploadedFileData | undefined,
    @Req() request: Request,
  ) {
    return this.storeFile(file, request, ALLOWED_IMAGE_TYPES, IMAGE_FORMAT_ERROR);
  }

  @Post('file')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES, files: 1 },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_DOCUMENT_TYPES[file.mimetype]) {
          callback(new BadRequestException(DOCUMENT_FORMAT_ERROR), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadFile(
    @UploadedFile() file: UploadedFileData | undefined,
    @Req() request: Request,
  ) {
    return this.storeFile(
      file,
      request,
      ALLOWED_DOCUMENT_TYPES,
      DOCUMENT_FORMAT_ERROR,
    );
  }

  private async storeFile(
    file: UploadedFileData | undefined,
    request: Request,
    allowedTypes: Record<string, string>,
    formatError: string,
  ) {
    if (!file) {
      throw new BadRequestException('Selecciona un archivo para subir.');
    }
    const extension = allowedTypes[file.mimetype];
    if (!extension) {
      throw new BadRequestException(formatError);
    }

    const uploadDir = resolveUploadDir(this.config);
    await mkdir(uploadDir, { recursive: true });
    const filename = `${randomUUID()}.${extension}`;
    await writeFile(join(uploadDir, filename), file.buffer);

    const configuredBase = this.config.get<string>('PUBLIC_API_URL')?.trim();
    const baseUrl = (
      configuredBase || `${request.protocol}://${request.get('host')}`
    ).replace(/\/$/, '');
    return { url: `${baseUrl}/uploads/${filename}` };
  }
}
