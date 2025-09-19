import FileUpload from "./components/FileUpload";

export default function Home() {
  return (
    <div>
      <div className="flex min-h-screen min-w-screen text-white">
        <div className="w-[50vw] min-h-screen">
          <FileUpload />
        </div>
        <div className="w-[50vw] min-h-screen border-l-2">2</div>
      </div>
    </div>
  );
}
