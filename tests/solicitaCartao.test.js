// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================
// Informe o número do grupo:
const grupo = 'GRUPO 07';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Rodrigo Lima Diôgo',
  'Júlio César Batista da Silva',
  'Francisco Robson Paulino Cruz',
  'Maria da Conceição Freitas Lopes',
  'Lucas do Nascimento Souza',
  'Thalyson de Sousa Batista Maia'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

const { solicitarCartao } = require('../src/solicitaCartao');
const { consultarInadimplencia } = require('../src/consultaCliente');

jest.mock('../src/consultaCliente');

describe('Testes da função solicitarCartao', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('A. Validação da idade', () => {
    test('deve lançar exceção quando a idade for inferior a 18 anos', () => {
      expect(() => {
        solicitarCartao('João Silva', 17, '12345678900', 3000);
      }).toThrow('Idade inválida');
    });

    test('deve lançar exceção quando a idade não for um número inteiro', () => {
      expect(() => {
        solicitarCartao('João Silva', 20.5, '12345678900', 3000);
      }).toThrow('Idade inválida');
    });

    test('não deve executar a consulta de inadimplência quando a idade for inválida', () => {
      expect(() => {
        solicitarCartao('João Silva', 16, '12345678900', 3000);
      }).toThrow('Idade inválida');
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test('deve prosseguir para a análise quando a idade for igual a 18 anos', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao('Ana Souza', 18, '12345678900', 2000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
    });
  });

  describe('B. Consulta de inadimplência', () => {
    test('deve negar a solicitação quando o cliente estiver inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao('Carlos Lima', 30, '11122233344', 3000);

      expect(resultado).toEqual({
        nome: 'Carlos Lima',
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Cliente possui inadimplência'
      });
    });

    test('deve encaminhar o CPF informado corretamente para a função de consulta', () => {
      consultarInadimplencia.mockReturnValue(false);
      const cpf = '98765432100';

      solicitarCartao('Maria Oliveira', 25, cpf, 2500);

      expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
    });

    test('deve impedir aprovação de cliente inadimplente mesmo com renda de cartão Premium', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(
        'Pedro Costa',
        40,
        '55566677788',
        10000
      );

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Cliente possui inadimplência');
    });
  });

  describe('C. Análise da renda', () => {
    test('deve reprovar cliente adimplente com renda inferior a R$ 1.500', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Lucas Alves',
        22,
        '12312312300',
        1499.99
      );

      expect(resultado).toEqual({
        nome: 'Lucas Alves',
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Renda insuficiente'
      });
    });

    test('deve aprovar modalidade Padrão com renda exatamente igual a R$ 1.500', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Fernanda Dias',
        28,
        '32132132100',
        1500
      );

      expect(resultado).toEqual({
        nome: 'Fernanda Dias',
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    test('deve aprovar modalidade Padrão com renda de R$ 4.999,99', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Rafael Mendes',
        35,
        '45645645600',
        4999.99
      );

      expect(resultado).toEqual({
        nome: 'Rafael Mendes',
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    test('deve aprovar modalidade Premium com renda exatamente igual a R$ 5.000', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Juliana Rocha',
        32,
        '78978978900',
        5000
      );

      expect(resultado).toEqual({
        nome: 'Juliana Rocha',
        modalidade: 'Premium',
        limite: 10000,
        motivo: 'Solicitação aprovada'
      });
    });

    test('deve aprovar modalidade Premium com renda superior a R$ 5.000', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Marcos Paulo',
        45,
        '15915915900',
        8500
      );

      expect(resultado).toEqual({
        nome: 'Marcos Paulo',
        modalidade: 'Premium',
        limite: 10000,
        motivo: 'Solicitação aprovada'
      });
    });
  });

  describe('D. Retorno da função', () => {
    test('deve retornar objeto contendo os campos nome, modalidade, limite e motivo', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao('Paula Gomes', 29, '75375375300', 3500);

      expect(resultado).toHaveProperty('nome');
      expect(resultado).toHaveProperty('modalidade');
      expect(resultado).toHaveProperty('limite');
      expect(resultado).toHaveProperty('motivo');
    });

    test('deve remover espaços em branco no início e no final do nome', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        '   Beatriz Ferreira   ',
        27,
        '85285285200',
        4000
      );

      expect(resultado.nome).toBe('Beatriz Ferreira');
    });
  });
});
