package at.informatik.wiki;

import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.service.FolderService;
import at.informatik.wiki.data.service.StorageService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles(profiles = "dev")
public class ZipTest {
    @Autowired
    private StorageService storageService;

    @Autowired
    private FolderService folderService;

    @Test
    public void testZipping() {
        FolderModel folderModel = folderService.load(-1);
        storageService.createZip(folderModel);
    }
}
