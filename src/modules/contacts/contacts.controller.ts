import type { Request, Response } from 'express';
import contactsService from './contacts.service';
import {
  contactsPaginationSchema,
  contactsSearchSchema,
  createContactSchema,
  updateContactSchema,
} from './contacts.schemas';
import {
  BadRequestError,
  NotFoundError,
} from '../../shared/errors/custom-errors';
import type { AuthRequest } from '../auth/auth.types';

type ContactServiceType = typeof contactsService;

class ContactController {
  constructor(private contactService: ContactServiceType) {}

  async list(req: AuthRequest, res: Response) {
    const data = contactsPaginationSchema.parse(req.query);

    const result = await this.contactService.list(req.user!.id, data);

    return res.status(200).json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  }

  async search(req: AuthRequest, res: Response) {
    const data = contactsSearchSchema.parse(req.query);

    const result = await this.contactService.search(req.user!.id, data);

    return res.status(200).json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  }

  async get(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const contactId = Number(id);

    if (isNaN(contactId)) {
      throw new BadRequestError('Invalid contact ID');
    }

    const contact = await this.contactService.get(contactId, req.user!.id);

    if (!contact) {
      throw new NotFoundError('Contact not found');
    }

    return res.status(200).json({ success: true, data: contact });
  }

  async create(req: AuthRequest, res: Response) {
    const data = await createContactSchema.parse(req.body);

    const contact = await this.contactService.create(data, req.user!.id);

    return res.status(201).json({ success: true, data: contact });
  }

  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const contactId = Number(id);

    if (isNaN(contactId)) {
      throw new BadRequestError('Invalid contact ID');
    }

    const data = await updateContactSchema.parse(req.body);

    const contact = await this.contactService.update(
      contactId,
      data,
      req.user!.id,
    );

    if (!contact) {
      throw new NotFoundError('Contact not found');
    }

    return res.status(200).json({ success: true, data: contact });
  }

  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const contactId = Number(id);

    if (isNaN(contactId)) {
      throw new BadRequestError('Invalid contact ID');
    }

    const result = await this.contactService.delete(contactId, req.user!.id);

    if (!result) {
      throw new NotFoundError('Contact not found');
    }

    return res.status(204).json();
  }
}

export default new ContactController(contactsService);
