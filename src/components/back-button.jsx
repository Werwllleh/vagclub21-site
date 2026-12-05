'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LeftOutlined } from '@ant-design/icons';

const BackButton = ({ url, href, title }) => {
  const router = useRouter();
  const target = url || href;
  const label = title ? title : 'Назад';

  if (target) {
    return (
      <Link className="back-button" href={target}>
        <span className="back-button__icon"><LeftOutlined /></span>
        <span className="back-button__text">{label}</span>
      </Link>
    );
  }

  return (
    <button className="back-button" type="button" onClick={() => router.back()}>
      <span className="back-button__icon"><LeftOutlined /></span>
      <span className="back-button__text">{label}</span>
    </button>
  );
};

export default BackButton;
