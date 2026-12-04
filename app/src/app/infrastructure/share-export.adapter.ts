import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { ExportPort } from '../application/ports/export.port';

/**
 * `ExportPort` writing the file in the app's cache, then opening the system share menu. The file
 * leaves the app only towards the application the user picks. Checked on a device.
 */
export class ShareExportAdapter implements ExportPort {
  // The file type is derived from its extension by the share menu: the type argument is unused.
  async exportFile(fileName: string, content: string): Promise<void> {
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: fileName, files: [uri], dialogTitle: 'Exporter les cartes' });
    } catch (error) {
      // Closing the menu without choosing is not a failure.
      if (!(error instanceof Error && /cancel/i.test(error.message))) throw error;
    }
  }
}
