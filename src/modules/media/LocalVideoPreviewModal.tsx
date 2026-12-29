import { Film } from "lucide-react";
import { Modal } from "../../components/ui/Modal";

type Props = {
  src: string | null;
  title: string;
  isOpen: boolean;
  onClose: () => void;
};

export function LocalVideoPreviewModal({ src, title, isOpen, onClose }: Props) {
  return (
    <Modal
      isOpen={isOpen && Boolean(src)}
      onClose={onClose}
      title={<><Film size={17} className="text-cyan-500" /> {title}</>}
      size="2xl"
    >
      {src && (
        <video
          src={src}
          controls
          playsInline
          preload="metadata"
          className="max-h-[65vh] w-full rounded-xl bg-black"
        />
      )}
    </Modal>
  );
}
