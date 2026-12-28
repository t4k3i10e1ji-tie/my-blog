export const formatDate = (isoText: string): string => {
  const date = new Date(isoText);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};