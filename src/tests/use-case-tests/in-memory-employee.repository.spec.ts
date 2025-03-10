// src/tests/repositories/in-memory/in-memory-employee.repository.spec.ts
import { Employee, UserRole } from '@/domain/entities/employee.entity';
import { InMemoryEmployeeRepository } from '@/infrastructure/database/in-memory/in-memory-employee.repository';

describe('InMemoryEmployeeRepository', () => {
  let repository: InMemoryEmployeeRepository;

  beforeEach(() => {
    repository = new InMemoryEmployeeRepository();
  });

  it('should add an employee successfully', async () => {
    const employee = Employee.create(
      'user-123',
      'company-456',
      UserRole.EMPLOYEE,
    );
    const added = await repository.add(employee);
    expect(added).toEqual(employee);

    const found = await repository.findByUserId('user-123');
    expect(found).toHaveLength(1);
    expect(found[0]).toEqual(employee);
  });

  it('should update an employee', async () => {
    const employee = Employee.create(
      'user-123',
      'company-456',
      UserRole.EMPLOYEE,
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.add(employee);

    const updated = await repository.update(employee.id, {
      role: UserRole.ADMIN,
      endDate: new Date('2025-02-01T00:00:00.000Z'),
    });
    expect(updated.role).toEqual(UserRole.ADMIN);
    expect(updated.endDate?.toISOString()).toEqual(
      new Date('2025-02-01T00:00:00.000Z').toISOString(),
    );
  });

  it('should remove an employee', async () => {
    const employee = Employee.create(
      'user-123',
      'company-456',
      UserRole.EMPLOYEE,
    );
    await repository.add(employee);

    const removed = await repository.delete(employee.id);
    expect(removed).toEqual(employee);

    const found = await repository.findByUserId('user-123');
    expect(found).toHaveLength(0);
  });

  it('should find employees by company', async () => {
    const emp1 = Employee.create('user-1', 'company-456', UserRole.EMPLOYEE);
    const emp2 = Employee.create('user-2', 'company-456', UserRole.ADMIN);
    const emp3 = Employee.create('user-3', 'company-789', UserRole.EMPLOYEE);

    await repository.add(emp1);
    await repository.add(emp2);
    await repository.add(emp3);

    const companyEmployees = await repository.findByCompany('company-456');
    expect(companyEmployees).toHaveLength(2);
    expect(companyEmployees.map((emp) => emp.companyId)).toEqual([
      'company-456',
      'company-456',
    ]);
  });

  it('should find employees by user id', async () => {
    const emp1 = Employee.create('user-123', 'company-456', UserRole.EMPLOYEE);
    const emp2 = Employee.create('user-123', 'company-789', UserRole.ADMIN);
    const emp3 = Employee.create('user-999', 'company-456', UserRole.EMPLOYEE);

    await repository.add(emp1);
    await repository.add(emp2);
    await repository.add(emp3);

    const userEmployees = await repository.findByUserId('user-123');
    expect(userEmployees).toHaveLength(2);
    expect(userEmployees.every((emp) => emp.userId === 'user-123')).toBe(true);
  });
});
