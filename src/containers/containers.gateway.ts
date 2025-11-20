import { Injectable } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Container, Zone } from '@prisma/client';

export type ContainerWithZone = Container & { zone: Zone | null };

@WebSocketGateway({ namespace: '/ws/containers', cors: { origin: '*' } })
@Injectable()
export class ContainersGateway {
  @WebSocketServer()
  private readonly server: Server;

  emitContainerUpdated(container: ContainerWithZone) {
    this.server.emit('container.updated', container);
  }
}
