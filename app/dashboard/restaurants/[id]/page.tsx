import RestaurantDetail from './RestaurantDetail';

export function generateStaticParams() {
  return [{ id: '0' }];
}

export default function Page() {
  return <RestaurantDetail />;
}
