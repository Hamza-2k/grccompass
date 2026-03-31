import styles from "./update-metadata.module.css";

export default function UpdatePage() {
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Caution</h1>
        <p>
          GRC Documents/Frameworks have a many-to-many relationship with the
          metadata stored in the database.
        </p>
        <p>
          Updating metadata, depending on change/update, will change the defined
          relation of documents.
        </p>
        <p>
          For example: If you update jurisdiction metadata from Canada to USA,
          all documents connected will have their jurisdiction re-defined from
          Canada to USA.
        </p>
        <p>
          Similarly, deleting metadata of any type also removes the relation
          those documents have with said metadata.
        </p>
        <p>
          For example: If you delete Jurisdiction metadata for Canada, all GRC
          Documents/Frameworks will lose that jurisdiction relation.
        </p>
        <p>Be cautious and careful when making your changes.</p>
      </div>
    </>
  );
}
