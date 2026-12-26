/** Each photo's pen drawing, which is what the site shows. */
export default `
  ALTER TABLE images
    ADD COLUMN drawing       BYTEA,
    ADD COLUMN drawing_small BYTEA;
`;
