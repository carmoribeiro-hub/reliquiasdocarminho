import lightLogo from '@/assets/logo-fundo-branco.asset.json';
import darkLogo from '@/assets/logo-fundo-preto.asset.json';

export function BrandLogo({ className, surface = 'light' }: { className?: string; surface?: 'light' | 'dark' }) {
  return (
    <img
      src={surface === 'dark' ? darkLogo.url : lightLogo.url}
      alt="Logomarca oficial Relíquias do Carminho — Relembrando o passado"
      width={surface === 'dark' ? 1024 : 1320}
      height={surface === 'dark' ? 1024 : 1320}
      className={className}
    />
  );
}