import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { ListQueryDto } from './dto/list-query.dto.js';

export async function listPage<T extends ObjectLiteral>(
  builder: SelectQueryBuilder<T>,
  query: ListQueryDto,
  alias: string,
  defaultSort: string,
  allowedSorts: string[],
) {
  const sortBy = allowedSorts.includes(query.sortBy ?? '')
    ? query.sortBy!
    : defaultSort;
  const [items, total] = await builder
    .orderBy(
      `${alias}.${sortBy}`,
      query.order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC',
    )
    .skip(((query.page ?? 1) - 1) * (query.limit ?? 20))
    .take(query.limit ?? 20)
    .getManyAndCount();
  return {
    items,
    pagination: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total,
      pages: Math.ceil(total / (query.limit ?? 20)),
    },
  };
}
