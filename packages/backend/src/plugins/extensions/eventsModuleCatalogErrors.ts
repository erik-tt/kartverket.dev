import { CATALOG_ERRORS_TOPIC } from '@backstage/plugin-catalog-backend';
import {
  coreServices,
  createBackendModule,
} from '@backstage/backend-plugin-api';
import { eventsServiceRef, EventParams } from '@backstage/plugin-events-node';
import { notificationService } from '@backstage/plugin-notifications-node';

interface EventsPayload {
  entity: string;
  location?: string;
  errors: Error[];
}

interface EventsParamsWithPayload extends EventParams {
  eventPayload: EventsPayload;
}

export const eventsModuleCatalogErrors = createBackendModule({
  pluginId: 'events',
  moduleId: 'catalog-errors',
  register(env) {
    env.registerInit({
      deps: {
        events: eventsServiceRef,
        logger: coreServices.logger,
        notificationService: notificationService,
      },
      // eslint-disable-next-line @typescript-eslint/no-shadow
      async init({ events, logger, notificationService }) {
        logger.info(
          'PRØVER Å SENDE NOTIFICATION-------------------------------------',
        );
        // try {
        //   await notificationService.send({
        //     recipients: {
        //       type: 'broadcast',
        //     },
        //     payload: {
        //       title: 'TEST-2',
        //     },
        //   });
        // } catch (error) {
        //   logger.error('KLARTE IKKE LAGE NOTIFICATION:');
        // }

        events.subscribe({
          id: 'catalog',
          topics: [CATALOG_ERRORS_TOPIC],
          async onEvent(params: EventParams): Promise<void> {
            const event = params as EventsParamsWithPayload;
            const { entity, location, errors } = event.eventPayload;
            // Add custom logic here for responding to errors
            for (const error of errors) {
              await notificationService.send({
                recipients: {
                  type: 'entity',
                  entityRef: entity,
                },
                payload: {
                  title: error.message,
                  description: `Error from catalog-info.yaml: ${location}`,
                  severity: 'high',
                },
              });
              logger.warn(
                'TESTA LOGGARNA LOGGAR LOGGAR TESTA TESTA TESTA TESTA',
              );
              logger.warn(error.message, {
                entity,
                location,
              });
            }
          },
        });
      },
    });
  },
});
