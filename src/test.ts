import { Request } from 'express';
const req = { } as Request;
req.user = { id: '1', email: 'teste@teste.com', employees: [] };
console.log(req.user);

