package com.crashmap.back_end;

import java.time.LocalDate;
import java.time.LocalTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.crashmap.back_end.model.Accident;
import com.crashmap.back_end.model.Borough;
import com.crashmap.back_end.repo.AccidentRepository;
import com.crashmap.back_end.repo.BoroughRepository;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final BoroughRepository boroughRepo;
    private final AccidentRepository accidentRepo;

    public DatabaseInitializer(BoroughRepository boroughRepo, AccidentRepository accidentRepo) {
        this.boroughRepo = boroughRepo;
        this.accidentRepo = accidentRepo;
    }

    @Override
    public void run(String... args) throws Exception {

        if (!boroughRepo.existsByName("Camden")) {
            boroughRepo.save(new Borough("Camden", true));
        }
        if (!boroughRepo.existsByName("Greenwich")) {
            boroughRepo.save(new Borough("Greenwich", true));
        }
        if (!boroughRepo.existsByName("Hackney")) {
            boroughRepo.save(new Borough("Hackney", true));
        }

        Borough camden = boroughRepo.findByName("Camden")
                .orElseThrow(() -> new RuntimeException("Camden not found"));
        Borough hackney = boroughRepo.findByName("Hackney")
                .orElseThrow(() -> new RuntimeException("Hackney not found"));

        if (accidentRepo.existsById("A001")) return;

        Accident a1 = new Accident();
        a1.setId("A001");
        a1.setBorough(camden);
        a1.setAccidentDate(LocalDate.of(2026, 3, 12));
        a1.setAccidentTime(LocalTime.of(14, 30));
        a1.setLatitude(51.5416);
        a1.setLongitude(-0.1420);
        a1.setNumberOfVehicles(2);
        a1.setNumberOfCasualties(1);
        accidentRepo.save(a1);

        Accident a2 = new Accident();
        a2.setId("A002");
        a2.setBorough(hackney);
        a2.setAccidentDate(LocalDate.of(2026, 3, 10));
        a2.setAccidentTime(LocalTime.of(9, 15));
        a2.setLatitude(51.5450);
        a2.setLongitude(-0.0550);
        a2.setNumberOfVehicles(3);
        a2.setNumberOfCasualties(2);
        accidentRepo.save(a2);

        System.out.println("Database initialized successfully!");
    }
}