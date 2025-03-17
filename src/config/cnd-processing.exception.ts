import { HttpException, HttpStatus } from '@nestjs/common';

export class CndProcessingException extends HttpException {
  constructor(message: string, cause?: any) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'CndProcessingException',
        message,
        cause: cause ? cause.message : undefined,
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

