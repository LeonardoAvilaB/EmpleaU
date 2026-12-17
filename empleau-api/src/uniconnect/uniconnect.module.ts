import { Global, Module } from '@nestjs/common';
import { UniConnectClient } from './uniconnect.client';
import { UniConnectController } from './uniconnect.controller';

@Global()
@Module({
  controllers: [UniConnectController],
  providers: [UniConnectClient],
  exports: [UniConnectClient],
})
export class UniConnectModule {}
