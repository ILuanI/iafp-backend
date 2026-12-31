import type { EntityManager } from 'typeorm';
import {
  MediaFile,
  MediaType,
} from '../../modules/content/entities/media-file.entity.js';
import { NewsDetail } from '../../modules/content/entities/news-detail.entity.js';
import { News } from '../../modules/content/entities/news.entity.js';
import { Review } from '../../modules/content/entities/review.entity.js';

const NEWS_DATA = [
  {
    slug: 'diciembre-con-proposito-2025',
    title: 'Diciembre con Propósito 2025 IAFP',
    summary:
      'El espíritu navideño inunda IAFP y nuestra pasión por la enseñanza sigue más fuerte que nunca en el cierre del año.',
    category: 'Comunidad',
    facebookUrl: 'https://www.facebook.com/IAFPINSTITUTO2023/posts/pfbid02JvVxp5Q7aFJjH2CCvmtYsvAy6my8UF6uNFQFDbuBxFkwQA891jspXwqBByMfcnL9l',
    imageUrl: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia1.webp',
    publishedAt: new Date('2026-01-04T15:00:00.000Z'),
    isPublished: true,
    content:
      'Diciembre es un mes para compartir, reconocer lo aprendido y mirar con ilusión los nuevos comienzos. En IAFP, la comunidad se reunió para celebrar el espíritu navideño y cerrar el año con propósito.\n\nLa jornada reunió a estudiantes y docentes en un espacio de encuentro y participación, reflejando el compromiso y la energía que acompañan cada etapa de la formación.',
    media: [
      {
        type: MediaType.Image,
        url: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia1.webp',
        description: 'Comunidad IAFP reunida en Diciembre con Propósito 2025',
        sortOrder: 0,
      },
    ],
  },
  {
    slug: 'luces-de-navidad-iafp-2025',
    title: 'Luces de Navidad en IAFP 2025',
    summary:
      'La exconcha acústica se llenó de música y espíritu navideño durante nuestro evento Luces de Navidad.',
    category: 'Eventos',
    facebookUrl: 'https://www.facebook.com/reel/25597453266558612',
    imageUrl: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia2.webp',
    publishedAt: new Date('2026-01-04T16:00:00.000Z'),
    isPublished: true,
    content:
      'El sábado 20 de diciembre de 2025, la exconcha acústica fue el punto de encuentro para celebrar Luces de Navidad IAFP 2025.\n\nLa música y el ambiente navideño acompañaron a nuestra comunidad en una jornada especial para compartir y cerrar el año juntos.',
    media: [
      {
        type: MediaType.Image,
        url: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia2.webp',
        description: 'Presentación en Luces de Navidad IAFP 2025',
        sortOrder: 0,
      },
    ],
  },
  {
    slug: 'imposicion-de-mandiles-2025',
    title: 'Imposición de Mandiles 2025',
    summary:
      'Así vivimos la Imposición de Mandiles IAFP 2025, un momento especial en la formación de nuestras estudiantes.',
    category: 'Formación',
    facebookUrl: 'https://www.facebook.com/reel/1190174819865887',
    imageUrl: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia3.webp',
    publishedAt: new Date('2026-01-04T17:00:00.000Z'),
    isPublished: true,
    content:
      'La Imposición de Mandiles IAFP 2025 marcó un momento especial en el camino formativo de nuestras estudiantes.\n\nLa ceremonia reunió a la comunidad educativa para acompañar este paso y reconocer el compromiso con el aprendizaje y la preparación profesional.',
    media: [
      {
        type: MediaType.Image,
        url: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia3.webp',
        description: 'Ceremonia de imposición de mandiles 2025',
        sortOrder: 0,
      },
    ],
  },
  {
    slug: 'desfile-dia-educacion-inicial-2025',
    title: 'Desfile por el Día de la Educación Inicial en Trujillo',
    summary:
      'Estudiantes y equipo del IAFP participaron con entusiasmo en la Plaza de Armas de Trujillo.',
    category: 'Eventos',
    facebookUrl: 'https://www.facebook.com/IAFPINSTITUTO2023/',
    imageUrl: 'https://iafpinstituto.edu.pe/images/inicio/noticias/noticia4.webp',
    publishedAt: null,
    isPublished: false,
    content:
      'Borrador pendiente de revisión editorial sobre la participación en el desfile por el Día de la Educación Inicial.',
    media: [],
  },
] as const;

const REVIEWS_DATA = [
  {
    author: 'María Fernanda Paredes',
    comment:
      'La formación práctica en Auxiliar de Educación Inicial me permitió conseguir trabajo rápidamente antes de terminar mis estudios.',
    photoUrl: null,
    isPublished: true,
  },
  {
    author: 'Luis Alberto Mendoza',
    comment:
      'Excelentes docentes y flexibilidad para estudiar en modalidad virtual sin descuidar mi horario laboral.',
    photoUrl: null,
    isPublished: true,
  },
  {
    author: 'Camila Rodríguez',
    comment:
      'Los talleres presenciales y la bolsa de trabajo del instituto marcan una gran diferencia al momento de buscar oportunidades.',
    photoUrl: null,
    isPublished: true,
  },
] as const;

export interface ContentSeedResult {
  newsInserted: number;
  mediaInserted: number;
  reviewsInserted: number;
}

export async function seedContent(
  manager: EntityManager,
): Promise<ContentSeedResult> {
  const newsRepo = manager.getRepository(News);
  const detailsRepo = manager.getRepository(NewsDetail);
  const mediaRepo = manager.getRepository(MediaFile);
  const reviewsRepo = manager.getRepository(Review);

  let newsInserted = 0;
  let mediaInserted = 0;

  for (const data of NEWS_DATA) {
    let news = await newsRepo.findOneBy({ slug: data.slug });
    if (!news) {
      news = await newsRepo.save(
        newsRepo.create({
          slug: data.slug,
          title: data.title,
          summary: data.summary,
          category: data.category,
          facebookUrl: data.facebookUrl,
          imageUrl: data.imageUrl,
          publishedAt: data.publishedAt,
          isPublished: data.isPublished,
        }),
      );
      newsInserted += 1;
    } else {
      await newsRepo.update(news.id, {
        title: data.title,
        summary: data.summary,
        category: data.category,
        imageUrl: data.imageUrl,
        facebookUrl: data.facebookUrl,
        publishedAt: data.publishedAt,
        isPublished: data.isPublished,
      });
    }

    let detail = await detailsRepo.findOneBy({ newsId: news.id });
    if (!detail) {
      detail = await detailsRepo.save(
        detailsRepo.create({
          newsId: news.id,
          content: data.content,
        }),
      );
    } else {
      await detailsRepo.update(detail.id, { content: data.content });
    }

    for (const item of data.media) {
      const exists = await mediaRepo.existsBy({
        newsDetailId: detail.id,
        url: item.url,
      });
      if (exists) continue;

      await mediaRepo.save(
        mediaRepo.create({
          newsDetailId: detail.id,
          type: item.type,
          url: item.url,
          description: item.description,
          sortOrder: item.sortOrder,
        }),
      );
      mediaInserted += 1;
    }
  }

  let reviewsInserted = 0;
  for (const data of REVIEWS_DATA) {
    const exists = await reviewsRepo.existsBy({
      author: data.author,
      comment: data.comment,
    });
    if (exists) continue;

    await reviewsRepo.save(reviewsRepo.create(data));
    reviewsInserted += 1;
  }

  return { newsInserted, mediaInserted, reviewsInserted };
}
