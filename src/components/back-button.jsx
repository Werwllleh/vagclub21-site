'use client'

import { useRouter } from 'next/navigation'
import { LeftOutlined } from "@ant-design/icons";

const BackButton = ({ url, href, title }) => {
  const router = useRouter();
  const target = url || href;

  const handleClick = () => {
    if (target) {
      router.push(target, { scroll: false });
    } else {
      router.back();
    }
  };

  return (
    <button className="back-button" type="button" onClick={handleClick}>
      <span className="back-button__icon"><LeftOutlined /></span>
      <span className="back-button__text">{title ? title : 'Назад'}</span>
    </button>
  );
};

export default BackButton;
