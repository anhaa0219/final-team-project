import Image from 'next/image';
import { signImageUrl } from '@/lib/scene/signImages';
import type { SignBoard, SignType } from '@/lib/questions/types';

type SignPictureProps = { board: SignBoard; alt: string; size: 'large' | 'small' };

const MAX_SIZE = {
  large: { sign: 'max-h-36 max-w-full sm:max-h-44', plate: 'max-h-20 max-w-32 sm:max-w-40' },
  small: {
    sign: 'max-h-14 max-w-20 sm:max-h-20 sm:max-w-28',
    plate: 'max-h-10 max-w-14 sm:max-w-20',
  },
};

// Албан ёсны тэмдгийн хавтгай зураг, доор нь нэмэлт хавтан. alt нь хариултыг хэлж өгөх ёсгүй
export function SignPicture({ board, alt, size }: SignPictureProps) {
  const picture = (type: SignType, text: string, maxSize: string) => (
    <Image
      src={signImageUrl(type) ?? ''}
      alt={text}
      width={256}
      height={256}
      unoptimized
      className={`h-auto w-auto ${maxSize}`}
    />
  );
  return (
    <span className="flex flex-col items-center gap-1.5">
      {picture(board.type, alt, MAX_SIZE[size].sign)}
      {board.below && picture(board.below, 'Нэмэлт хавтан', MAX_SIZE[size].plate)}
    </span>
  );
}
