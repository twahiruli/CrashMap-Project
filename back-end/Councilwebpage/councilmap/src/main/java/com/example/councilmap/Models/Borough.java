package com.example.councilmap.Models;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "boroughs")
public class Borough {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(unique = true, nullable = false)
    private String name;

    @Column(name = "inner_london")
    private Boolean innerLondon;

    @OneToMany(mappedBy = "borough")
    private List<Accident> accidents;

    public Borough() {}

    public Borough(String name, Boolean innerLondon) {
        this.name = name;
        this.innerLondon = innerLondon;
    }

    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Boolean isInnerLondon() {
        return innerLondon;
    }

    public List<Accident> getAccidents() {
        return accidents;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setInnerLondon(Boolean innerLondon) {
        this.innerLondon = innerLondon;
    }

    public void setAccidents(List<Accident> accidents) {
        this.accidents = accidents;
    }
}
