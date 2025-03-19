import {
  CreateEmployeeDTO,
  UpdateEmployeeDTO,
} from '@/application/employee/dtos/employee.dto';
import { UserRole } from '@/domain/entities/employee.entity';
import { InMemoryEmployeeRepository } from '@/infrastructure/database/in-memory/in-memory-employee.repository';
import { EmployeeService } from '@/infrastructure/services/employee.service';
import { Test, TestingModule } from '@nestjs/testing';

// Como o EmployeeService depende do PrismaEmployeeRepository, vamos sobrescrever essa dependência
import { PrismaEmployeeRepository } from '@/infrastructure/database/prisma/prisma-employee.repository';

describe('EmployeeService (usando InMemoryEmployeeRepository)', () => {
  let employeeService: EmployeeService;
  let employeeRepository: InMemoryEmployeeRepository;

  beforeEach(async () => {
    employeeRepository = new InMemoryEmployeeRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeeService,
        { provide: PrismaEmployeeRepository, useValue: employeeRepository },
      ],
    }).compile();

    employeeService = module.get<EmployeeService>(EmployeeService);
  });

  describe('addEmployee', () => {
    it('deve adicionar um empregado com sucesso', async () => {
      const companyId = 'company-1';
      const createEmployeeDto: CreateEmployeeDTO = {
        userId: 'new-user',
        role: UserRole.EMPLOYEE,
      };

      const employee = await employeeService.addEmployee(
        companyId,
        createEmployeeDto,
      );
      expect(employee).toBeDefined();
      expect(employee.userId).toBe(createEmployeeDto.userId);
      expect(employee.role).toEqual(UserRole.EMPLOYEE);

      const foundEmployee = await employeeRepository.findByUserAndCompany(
        createEmployeeDto.userId,
        companyId,
      );
      expect(foundEmployee).toBeDefined();
      expect(foundEmployee?.role).toEqual(UserRole.EMPLOYEE);
    });

    it('deve lançar erro ao tentar adicionar um empregado já existente', async () => {
      const companyId = 'company-1';
      const createEmployeeDto: CreateEmployeeDTO = {
        userId: 'existing-user',
        role: UserRole.EMPLOYEE,
      };

      // Adiciona o empregado manualmente no repositório in-memory
      await employeeRepository.addUserToCompany(
        createEmployeeDto.userId,
        companyId,
        UserRole.EMPLOYEE,
      );

      await expect(
        employeeService.addEmployee(companyId, createEmployeeDto),
      ).rejects.toThrow('Empregado já associado à empresa.');
    });
  });

  describe('listEmployees', () => {
    it('deve retornar uma lista vazia se não houver empregados', async () => {
      const companyId = 'company-1';
      const employees = await employeeService.listEmployees(companyId);
      expect(employees).toEqual([]);
    });

    it('deve retornar todos os empregados associados à empresa', async () => {
      const companyId = 'company-1';
      const employee1DTO: CreateEmployeeDTO = {
        userId: 'user-1',
        role: UserRole.EMPLOYEE,
      };
      const employee2DTO: CreateEmployeeDTO = {
        userId: 'user-2',
        role: UserRole.ADMIN,
      };

      // Adiciona os empregados diretamente no repositório in-memory
      await employeeRepository.addUserToCompany(
        employee1DTO.userId,
        companyId,
        employee1DTO.role,
      );
      await employeeRepository.addUserToCompany(
        employee2DTO.userId,
        companyId,
        employee2DTO.role,
      );

      const employees = await employeeService.listEmployees(companyId);
      expect(employees.length).toBe(2);

      const userIds = employees.map((emp) => emp.userId);
      expect(userIds).toContain(employee1DTO.userId);
      expect(userIds).toContain(employee2DTO.userId);
    });
  });

  describe('updateEmployee', () => {
    it('deve atualizar um empregado com sucesso', async () => {
      const companyId = 'company-1';
      const createDTO: CreateEmployeeDTO = {
        userId: 'user-1',
        role: UserRole.EMPLOYEE,
      };

      // Adiciona o empregado
      const employee = await employeeRepository.addUserToCompany(
        createDTO.userId,
        companyId,
        createDTO.role,
      );

      // Atualiza o empregado para ADMIN
      const updateDTO: UpdateEmployeeDTO = { role: UserRole.ADMIN };
      const updatedEmployee = await employeeService.updateEmployee(
        employee.id,
        updateDTO,
      );
      expect(updatedEmployee).toBeDefined();
      expect(updatedEmployee.role).toEqual(UserRole.ADMIN);
    });

    it('deve lançar erro ao tentar atualizar um empregado inexistente', async () => {
      const nonExistentId = 'non-existent-id';
      const updateDTO: UpdateEmployeeDTO = { role: UserRole.ADMIN };

      await expect(
        employeeService.updateEmployee(nonExistentId, updateDTO),
      ).rejects.toThrow();
    });
  });

  describe('deleteEmployee', () => {
    it('deve deletar um empregado com sucesso', async () => {
      const companyId = 'company-1';
      const createDTO: CreateEmployeeDTO = {
        userId: 'user-1',
        role: UserRole.EMPLOYEE,
      };

      // Adiciona o empregado
      const employee = await employeeRepository.addUserToCompany(
        createDTO.userId,
        companyId,
        createDTO.role,
      );

      // Deleta o empregado através do service
      const deletedEmployee = await employeeService.deleteEmployee(employee.id);
      expect(deletedEmployee).toBeDefined();
      expect(deletedEmployee.id).toEqual(employee.id);

      // Verifica se o empregado foi removido: usando toBeNull() em vez de toBeUndefined()
      const foundEmployee = await employeeRepository.findByUserAndCompany(
        createDTO.userId,
        companyId,
      );
      expect(foundEmployee).toBeNull();
    });

    it('deve lançar erro ao tentar deletar um empregado inexistente', async () => {
      const nonExistentId = 'non-existent-id';
      await expect(
        employeeService.deleteEmployee(nonExistentId),
      ).rejects.toThrow();
    });
  });
});
