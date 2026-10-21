import { prisma, Prisma } from '../../lib/prisma';
import type {
  ContactsPaginationInput,
  ContactsSearchInput,
  CreateContactInput,
  UpdateContactInput,
} from './contacts.schemas';

class ContactService {
  private async getPaginatedContacts(
    where: Prisma.ContactWhereInput,
    pagination: ContactsPaginationInput,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [items, total] = await prisma.$transaction([
      prisma.contact.findMany({
        where,
        orderBy: { id: 'desc' },
        skip,
        take: limit,
      }),
      prisma.contact.count({
        where,
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async list(userId: number, pagination: ContactsPaginationInput) {
    return this.getPaginatedContacts({ userId }, pagination);
  }

  async search(userId: number, options: ContactsSearchInput) {
    const { term, ...pagination } = options;

    return this.getPaginatedContacts(
      {
        userId,
        OR: [
          { firstName: { contains: term } },
          { lastName: { contains: term } },
          { email: { contains: term } },
          { phone: { contains: term } },
          { address: { contains: term } },
        ],
      },
      pagination,
    );
  }

  async get(id: number, userId: number) {
    return prisma.contact.findFirst({
      where: { id, userId },
    });
  }

  async create(data: CreateContactInput, userId: number) {
    return prisma.contact.create({
      data: {
        ...data,
        phone: data.phone ?? null,
        address: data.address ?? null,
        userId,
      },
    });
  }

  async update(id: number, data: UpdateContactInput, userId: number) {
    // Remove undefined fields
    const updateData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );

    const existingContact = await this.get(id, userId);

    if (!existingContact) {
      return null;
    }

    return prisma.contact.update({
      where: { id, userId },
      data: updateData,
    });
  }

  async delete(id: number, userId: number) {
    const existingContact = await this.get(id, userId);

    if (!existingContact) {
      return null;
    }

    return await prisma.contact.delete({
      where: { id, userId },
    });
  }
}

export default new ContactService();
