import React from 'react';

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'active'> {
  size?: number | string;
  className?: string;
  active?: boolean;
  glow?: boolean;
}

/**
 * 1. ASSISTENTE IA: Robô futurista com visor neon, antena tecnológica e nós de áudio
 */
export const IconAiAssistant: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'animate-pulse drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Antena com nó de transmissão */}
      <path
        d="M12 2V5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="2"
        r="1.25"
        className={active ? 'fill-cyan-400' : 'fill-current'}
      />

      {/* Cabeça do robô com cantos angulados futuristas */}
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Visor panorâmico / Olhos cibernéticos */}
      <rect
        x="7"
        y="9"
        width="10"
        height="3.5"
        rx="1.75"
        className={active ? 'fill-cyan-400/30 stroke-cyan-400' : 'fill-current/20 stroke-current'}
        strokeWidth="1.2"
      />
      <circle cx="9.5" cy="10.75" r="1" className={active ? 'fill-cyan-300' : 'fill-current'} />
      <circle cx="14.5" cy="10.75" r="1" className={active ? 'fill-cyan-300' : 'fill-current'} />

      {/* Grade da boca / Frequência de voz */}
      <path
        d="M8.5 15.5H15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10.5 14V17"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M13.5 14V17"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Orelhas / Sensores laterais */}
      <path d="M2 9.5V14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 9.5V14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

/**
 * 2. CONTROLE DE VOZ: Microfone com ondas sonoras dinâmicas
 */
export const IconVoiceControl: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'animate-pulse drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Corpo principal do microfone cápsula */}
      <rect
        x="9"
        y="2.5"
        width="6"
        height="11"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
        className={active ? 'fill-cyan-400/20' : ''}
      />
      {/* Linha de diafragma */}
      <line x1="9" y1="6.5" x2="15" y2="6.5" stroke="currentColor" strokeWidth="1.2" />

      {/* Suporte semicircular */}
      <path
        d="M6 9.5C6 13.0899 8.68629 16 12 16C15.3137 16 18 13.0899 18 9.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Haste e base do pedestal */}
      <path d="M12 16V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 20.5H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />

      {/* Ondas sonoras laterais (esquerda & direita) */}
      <path
        d="M3 8C2.3 9.2 2 10.5 2 12C2 13.5 2.3 14.8 3 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={active ? 'text-cyan-400 animate-pulse' : 'opacity-70'}
      />
      <path
        d="M21 8C21.7 9.2 22 10.5 22 12C22 13.5 21.7 14.8 21 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={active ? 'text-violet-400 animate-pulse' : 'opacity-70'}
      />
    </svg>
  );
};

/**
 * 3. POTÊNCIA MÁXIMA: Velocímetro gamer com raio luminoso integrado
 */
export const IconMaxPower: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'scale-105 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Arco de velocímetro de 240 graus */}
      <path
        d="M4.5 17.5C3.3 15.6 2.8 13.3 3.1 11C3.6 7.5 6.4 4.5 10 3.5C14.2 2.3 18.4 4.2 20.4 8C21.4 10 21.6 12.3 21 14.5C20.6 16.1 19.6 17.6 18.5 18.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Marcadores de graduação (ticks de alta velocidade) */}
      <line x1="6.5" y1="8.5" x2="8" y2="9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="4.5" x2="12" y2="6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="17.5" y1="8.5" x2="16" y2="9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />

      {/* Raio relâmpago de potência máxima no centro */}
      <path
        d="M13 8L8.5 14H13.5L11.5 21L17.5 13H12.5L14.5 8H13Z"
        fill="currentColor"
        className={active ? 'fill-cyan-400 text-cyan-400' : ''}
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * 4. DESEMPENHO: Medidor de potência / Dinamômetro com arcos de energia
 */
export const IconPerformance: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Arco externo do medidor de potência */}
      <path
        d="M3.5 16C2.5 14 2.2 11.6 2.7 9.4C3.5 5.7 6.7 2.8 10.5 2.2C15.2 1.5 19.5 4.3 21 8.8C21.7 11 21.4 13.5 20.2 15.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Níveis graduados de energia */}
      <circle cx="6" cy="14" r="1" fill="currentColor" opacity="0.6" />
      <circle cx="6" cy="9" r="1.1" fill="currentColor" opacity="0.8" />
      <circle cx="9" cy="5.5" r="1.2" fill="currentColor" />
      <circle cx="14" cy="5" r="1.3" className={active ? 'fill-cyan-400' : 'fill-current'} />
      <circle cx="18.5" cy="8.5" r="1.4" className={active ? 'fill-violet-400' : 'fill-current'} />

      {/* Ponteiro dinâmico apontando para o topo */}
      <path
        d="M12 18L15.8 8.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={active ? 'text-cyan-400' : ''}
      />
      {/* Núcleo central do dinamômetro */}
      <circle cx="12" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" className="fill-current/20" />
      <circle cx="12" cy="18" r="1.2" fill="currentColor" />
    </svg>
  );
};

/**
 * 5. JOGOS: Controle gamer com D-pad, botões neon e design futurista
 */
export const IconGaming: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Contorno do gamepad gamer */}
      <path
        d="M6 11H3.5C2.67 11 2 11.67 2 12.5C2 16.5 5 21 8.5 21C9.9 21 10.8 19.8 11.4 18.5L12 17L12.6 18.5C13.2 19.8 14.1 21 15.5 21C19 21 22 16.5 22 12.5C22 11.67 21.33 11 20.5 11H18C17 11 16.2 10.3 16 9.3L15.2 5.5C15 4.6 14.2 4 13.3 4H10.7C9.8 4 9 4.6 8.8 5.5L8 9.3C7.8 10.3 7 11 6 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* D-Pad direcional digital cruzado */}
      <path d="M6 14H10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8 12V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />

      {/* Botões de ação neon (X, Y, A, B) */}
      <circle cx="16" cy="13" r="1" className={active ? 'fill-cyan-400' : 'fill-current'} />
      <circle cx="18" cy="15" r="1" className={active ? 'fill-violet-400' : 'fill-current'} />

      {/* LED de status central */}
      <circle cx="12" cy="8" r="0.8" className={active ? 'fill-cyan-300 animate-ping' : 'fill-current'} />
    </svg>
  );
};

/**
 * 6. DPI: Mira tática com controles deslizantes integrados
 */
export const IconDpiTarget: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Mira circular central */}
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.4" className={active ? 'fill-rose-500/30' : ''} />
      <circle cx="12" cy="12" r="0.75" fill="currentColor" />

      {/* Eixos de mira com graduações */}
      <line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="2" y1="12" x2="5" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="19" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />

      {/* Controles deslizantes horizontais nas laterais do retículo */}
      <path d="M1 6H7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="4" y="5" width="2" height="2" rx="0.5" className={active ? 'fill-cyan-400' : 'fill-current'} />

      <path d="M17 18H23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="18" y="17" width="2" height="2" rx="0.5" className={active ? 'fill-violet-400' : 'fill-current'} />
    </svg>
  );
};

/**
 * 7. CONFIGURAÇÕES: Engrenagem tecnológica hexagonal / cibernética
 */
export const IconTechSettings: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'rotate-45 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Engrenagem dentada industrial com recorte octagonal */}
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Núcleo de circuito hexagonal central */}
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6" className={active ? 'fill-violet-500/20' : ''} />
      <circle cx="12" cy="12" r="1.2" className={active ? 'fill-cyan-400' : 'fill-current'} />
    </svg>
  );
};

/**
 * 8. HISTÓRICO: Relógio com seta anti-horária de retorno
 */
export const IconHistory: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Seta circular de retorno anti-horário */}
      <path
        d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ponteiros do relógio */}
      <path
        d="M12 7V12L15.5 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={active ? 'text-cyan-400' : ''}
      />
      {/* Marcador central */}
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  );
};

/**
 * 9. MEMÓRIA: Chip de computador (microprocessador com barramentos e die de silício)
 */
export const IconChipMemory: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(99,102,241,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Corpo principal do chip */}
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Núcleo de silício central */}
      <rect
        x="9"
        y="9"
        width="6"
        height="6"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.4"
        className={active ? 'fill-indigo-500/30' : ''}
      />
      {/* Ponto de orientação do chip (pino 1) */}
      <circle cx="7" cy="7" r="0.75" fill="currentColor" />

      {/* Pinos superiores */}
      <line x1="8.5" y1="2" x2="8.5" y2="5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="12" y1="2" x2="12" y2="5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="15.5" y1="2" x2="15.5" y2="5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />

      {/* Pinos inferiores */}
      <line x1="8.5" y1="19" x2="8.5" y2="22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="15.5" y1="19" x2="15.5" y2="22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />

      {/* Pinos esquerdos */}
      <line x1="2" y1="8.5" x2="5" y2="8.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="2" y1="12" x2="5" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="2" y1="15.5" x2="5" y2="15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />

      {/* Pinos direitos */}
      <line x1="19" y1="8.5" x2="22" y2="8.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="19" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="19" y1="15.5" x2="22" y2="15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

/**
 * 10. TEMPERATURA: Termômetro com graduações e indicador térmico
 */
export const IconThermometer: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Bulbo e coluna de mercúrio */}
      <path
        d="M14 14.76V3.5C14 2.4 13.1 1.5 12 1.5C10.9 1.5 10 2.4 10 3.5V14.76C8.2 15.8 7.3 17.8 7.6 20C8 21.7 9.4 22.8 11.2 23C13.4 23.2 15.4 21.8 16 19.7C16.4 17.9 15.6 15.9 14 14.76Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Nível de mercúrio preenchido */}
      <circle cx="12" cy="18.5" r="2.5" className={active ? 'fill-amber-400' : 'fill-current'} />
      <path d="M12 11V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={active ? 'text-amber-400' : ''} />

      {/* Marcas de graduação de temperatura */}
      <line x1="17" y1="5" x2="19.5" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="17" y1="8" x2="19.5" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="17" y1="11" x2="19.5" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

/**
 * 11. BATERIA: Bateria com indicador de energia luminosa (raio integrado)
 */
export const IconBatteryEnergy: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(16,185,129,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Chassi da bateria */}
      <rect
        x="2"
        y="6"
        width="17"
        height="12"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Terminal do polo positivo */}
      <path
        d="M21 10V14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Raio relâmpago de carga no centro */}
      <path
        d="M11.5 8L7.5 12.5H11.5L9.5 16L14.5 11.5H10.5L11.5 8Z"
        fill="currentColor"
        className={active ? 'fill-emerald-400 text-emerald-400' : ''}
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </svg>
  );
};

/**
 * 12. SEGURANÇA: Escudo tecnológico com reforço balístico e verificação luminosa
 */
export const IconTechShield: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Casco chanfrado do escudo balístico */}
      <path
        d="M12 2L4 5.5V11C4 16.5 7.4 20.8 12 22C16.6 20.8 20 16.5 20 11V5.5L12 2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Checkmark luminoso no centro */}
      <path
        d="M9 12L11 14L15.5 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={active ? 'text-emerald-400' : ''}
      />
    </svg>
  );
};

/**
 * 13. INTERROMPER: Botão quadrado de parada tática (Stop)
 */
export const IconStopSquare: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Moldura circular externa com bordas táticas */}
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
      {/* Bloco quadrado de parada no centro */}
      <rect
        x="8"
        y="8"
        width="8"
        height="8"
        rx="1.5"
        fill="currentColor"
        className={active ? 'fill-rose-500 text-rose-500' : ''}
      />
    </svg>
  );
};

/**
 * 14. CONFIRMAÇÃO: Check luminoso com anel radiante
 */
export const IconLuminousCheck: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Anel circular de confirmação */}
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeWidth="1.8"
        className={active ? 'stroke-cyan-400' : ''}
      />
      {/* Símbolo de verificação estilizado com espessura uniforme */}
      <path
        d="M7.5 12L10.5 15L16.5 9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={active ? 'text-cyan-300' : ''}
      />
    </svg>
  );
};

/**
 * 15. ERRO: Alerta triangular chanfrado com ponto de exclamação de perigo
 */
export const IconTriangleAlert: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Triângulo com cantos arredondados de alta visibilidade */}
      <path
        d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Haste de exclamação */}
      <line
        x1="12"
        y1="9"
        x2="12"
        y2="13.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={active ? 'text-rose-400' : ''}
      />
      {/* Ponto de exclamação */}
      <circle cx="12" cy="17" r="1.1" fill="currentColor" className={active ? 'fill-rose-400' : ''} />
    </svg>
  );
};

/**
 * 16. HOME NANO-CORE: Centro de comando cibernético e núcleo base
 */
export const IconCoreHome: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'scale-105 drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Telhado angular da base / Nexus */}
      <path
        d="M3 10.5L12 3L21 10.5V19.5C21 20.3 20.3 21 19.5 21H14.5V14.5H9.5V21H4.5C3.7 21 3 20.3 3 19.5V10.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Núcleo de energia central */}
      <circle
        cx="12"
        cy="9.5"
        r="1.8"
        className={active ? 'fill-cyan-400 stroke-cyan-300' : 'fill-current/30 stroke-current'}
        strokeWidth="1"
      />
      {/* Feixe de dados do topo */}
      <line
        x1="12"
        y1="3"
        x2="12"
        y2="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={active ? 'text-cyan-300' : ''}
      />
    </svg>
  );
};

/**
 * 17. DISPOSITIVO: Terminal mobile com barramento de silício e visor holográfico
 */
export const IconCoreDevice: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Moldura unibody do smartphone */}
      <rect
        x="6"
        y="2.5"
        width="12"
        height="19"
        rx="2.8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Câmera / Alto-falante de topo */}
      <line x1="10.5" y1="5.5" x2="13.5" y2="5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Linhas holográficas de telemetria no display */}
      <line
        x1="8.5"
        y1="9.5"
        x2="15.5"
        y2="9.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className={active ? 'text-cyan-400' : 'opacity-60'}
      />
      <line
        x1="8.5"
        y1="12.5"
        x2="13.5"
        y2="12.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className={active ? 'text-violet-400' : 'opacity-60'}
      />
      {/* Barra de gestos inferior */}
      <line
        x1="10"
        y1="18.5"
        x2="14"
        y2="18.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={active ? 'text-cyan-300' : ''}
      />
    </svg>
  );
};

/**
 * 18. COMPARADOR: Matriz comparativa dual-core com vetores de análise
 */
export const IconCoreCompare: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Vetor superior de fluxo (esquerda para direita) */}
      <path
        d="M5 7.5H19M19 7.5L15 4M19 7.5L15 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={active ? 'text-cyan-400' : ''}
      />
      {/* Vetor inferior de fluxo comparativo (direita para esquerda) */}
      <path
        d="M19 16.5H5M5 16.5L9 13M5 16.5L9 20"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={active ? 'text-violet-400' : ''}
      />
      {/* Marcador de nó diferencial */}
      <circle cx="5" cy="7.5" r="1.5" className={active ? 'fill-cyan-400' : 'fill-current'} />
      <circle cx="19" cy="16.5" r="1.5" className={active ? 'fill-violet-400' : 'fill-current'} />
    </svg>
  );
};

/**
 * 19. ULTRA REDE / PING: Radar de ondas quânticas e transceptor de ultrabaixa latência
 */
export const IconCoreNetwork: React.FC<IconProps> = ({
  size = 20,
  className = '',
  active = false,
  glow = true,
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${
        active ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]' : ''
      } ${className}`}
      {...props}
    >
      {/* Antena transceptora central com mastro */}
      <line x1="12" y1="12" x2="12" y2="21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle
        cx="12"
        cy="11"
        r="2"
        className={active ? 'fill-emerald-400 stroke-emerald-300' : 'fill-current stroke-current'}
        strokeWidth="1"
      />
      <circle cx="12" cy="11" r="0.75" fill="currentColor" />

      {/* Arco de radar de ondas interno */}
      <path
        d="M8.5 7.5C10.5 5.5 13.5 5.5 15.5 7.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className={active ? 'text-emerald-400 animate-pulse' : 'opacity-70'}
      />

      {/* Arco de radar de ondas externo (ultra alcance) */}
      <path
        d="M5 4C9 0 15 0 19 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className={active ? 'text-cyan-400' : 'opacity-50'}
      />

      {/* Base estabilizadora do mastro */}
      <line x1="9" y1="21" x2="15" y2="21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

