import { Tag } from '@carbon/react';

type Props = {
  title: string;
  lede: string;
  cadence?: string;
};

export default function PageHead({ title, lede, cadence }: Props) {
  return (
    <header className="wp-page-head">
      {cadence && (
        <Tag type="cool-gray" size="sm">
          {cadence}
        </Tag>
      )}
      <h1 className="cds--type-productive-heading-05">{title}</h1>
      <p className="cds--type-body-long-01">{lede}</p>
    </header>
  );
}