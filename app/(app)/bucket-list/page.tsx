import { BucketListView } from "@/components/bucket-list/bucket-list-view";

export default function BucketListPage() {
  return (
    <div>
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-xl font-bold text-neutral-100">Bucket List</h1>
        <p className="text-sm text-neutral-500">Things you want to do — alone or with friends</p>
      </div>
      <BucketListView />
    </div>
  );
}
